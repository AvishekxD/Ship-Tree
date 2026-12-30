import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Zap } from 'lucide-react';

interface TraceHop {
  id: string;
  label: string;
  layer: string;
  hitMs: number;
  missMs: number;
  status: string;
  detail: string;
  tip: string;
}

const HOPS: TraceHop[] = [
  { id: 'browser', label: 'Browser Client', layer: 'Client', hitMs: 1, missMs: 1, status: 'HTTPS', detail: 'Attaches UUID Idempotency-Key + HttpOnly session cookie.', tip: 'Always generate idempotency keys per checkout attempt, not per retry.' },
  { id: 'dns', label: 'DNS Resolver', layer: 'Edge', hitMs: 2, missMs: 18, status: 'A/AAAA', detail: 'Resolves api.shiptree.dev to nearest edge POP IP.', tip: 'Low TTL speeds failover; high TTL cuts repeat lookup latency.' },
  { id: 'tls', label: 'TLS 1.3 Handshake', layer: 'Edge', hitMs: 0, missMs: 22, status: '1-RTT', detail: 'Establishes encrypted channel with certificate verification.', tip: 'Keep-alive & TLS resumption drop repeat requests to 0ms overhead.' },
  { id: 'cdn', label: 'Edge CDN', layer: 'Edge', hitMs: 6, missMs: 6, status: 'BYPASS', detail: 'POST mutations bypass cache straight toward origin WAF.', tip: 'Never cache private authenticated API payloads on shared CDNs.' },
  { id: 'waf', label: 'WAF & Rate Limit', layer: 'Security', hitMs: 3, missMs: 3, status: 'ALLOW', detail: 'Checks bot score, payload size, SQLi signatures & 429 quotas.', tip: 'Layer edge IP limits with per-user application quotas.' },
  { id: 'lb', label: 'Load Balancer / GW', layer: 'Edge', hitMs: 2, missMs: 2, status: 'ROUTE', detail: 'Routes /v1/checkout to healthy pod in payments-svc.', tip: 'Enforce strict upstream timeouts (e.g., 5s) so pods do not hang.' },
  { id: 'auth', label: 'AuthN / AuthZ', layer: 'Security', hitMs: 8, missMs: 18, status: '200 OK', detail: 'Validates JWT signature, expiry, and orgId ownership.', tip: 'Verify ownership server-side on every single read and write.' },
  { id: 'api', label: 'Checkout API Pod', layer: 'Compute', hitMs: 4, missMs: 4, status: 'TRACE', detail: 'Recomputes total server-side from DB prices, never trusting client.', tip: 'Propagate W3C traceparent header to downstream logs & DB.' },
  { id: 'redis', label: 'Redis Cache / Idem', layer: 'Data', hitMs: 1, missMs: 2, status: 'HIT/SET', detail: 'Checks idem:org:uuid key for duplicate double-tap retries.', tip: 'Always set a TTL expiration and jitter to prevent stampedes.' },
  { id: 'pg', label: 'Postgres Primary', layer: 'Data', hitMs: 0, missMs: 36, status: 'COMMIT', detail: 'Writes order + line_items inside a single ACID transaction.', tip: 'Use composite indexes and connection pooling (PgBouncer).' },
  { id: 'stripe', label: 'External Payment API', layer: 'Vendor', hitMs: 0, missMs: 215, status: '200 OK', detail: 'Calls upstream card processor with idempotency key + timeout.', tip: 'Third-party APIs are almost always the dominant p99 latency slice.' },
  { id: 'kafka', label: 'Kafka / SQS Event', layer: 'Async', hitMs: 0, missMs: 3, status: 'ENQ', detail: 'Publishes order.paid for receipt email, PDF invoice & analytics (skipped on idempotent retry!).', tip: 'Keep slow side effects async with retries and a Dead Letter Queue.' },
];

export function HttpTraceLab() {
  const [cacheHit, setCacheHit] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [running, setRunning] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const id of timers.current) window.clearTimeout(id);
    };
  }, []);

  const totalMs = HOPS.reduce((sum, h) => sum + (cacheHit ? h.hitMs : h.missMs), 0);

  const sendRequest = () => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    setRunning(true);
    setActiveIdx(0);
    setSelectedIdx(0);

    HOPS.forEach((_, idx) => {
      const tid = window.setTimeout(() => {
        setActiveIdx(idx);
        setSelectedIdx(idx);
        if (idx === HOPS.length - 1) setRunning(false);
      }, idx * 240);
      timers.current.push(tid);
    });
  };

  const reset = () => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    setRunning(false);
    setActiveIdx(-1);
  };

  const current = HOPS[selectedIdx];

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={running}
            onClick={sendRequest}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-[12.5px] font-semibold text-[var(--cta-text)] hover:opacity-90 disabled:opacity-50"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            {running ? 'Tracing...' : 'Send POST /checkout'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={cacheHit}
            onClick={() => setCacheHit((v) => !v)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              cacheHit
                ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {cacheHit ? 'Idempotency Retry (Cache HIT)' : 'Fresh Request (Cache MISS)'}
          </button>
        </div>

        <div className="font-mono-tabular text-right">
          <div className="text-[10px] uppercase text-[var(--text-muted)]">Total Round-Trip</div>
          <div className="text-lg font-semibold text-[var(--text-primary)]">{totalMs} ms</div>
        </div>
      </div>

      {/* Hop Waterfall */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-1.5 lg:col-span-8">
          {HOPS.map((hop, idx) => {
            const ms = cacheHit ? hop.hitMs : hop.missMs;
            const widthPct = totalMs > 0 ? Math.max(ms > 0 ? 4 : 1, (ms / totalMs) * 100) : 0;
            const isActive = activeIdx === idx;
            const isPassed = activeIdx > idx;
            const isSelected = selectedIdx === idx;

            return (
              <button
                key={hop.id}
                type="button"
                onClick={() => {
                  for (const id of timers.current) window.clearTimeout(id);
                  timers.current = [];
                  setRunning(false);
                  setSelectedIdx(idx);
                }}
                className={`flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors ${
                  isActive || isSelected
                    ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)]'
                    : isPassed
                      ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] semantic-dot'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] hover:border-[var(--border-grid)]'
                }`}
              >
                <span className="font-mono-tabular w-6 shrink-0 text-[10px] text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="w-28 shrink-0 truncate text-[12px] font-medium text-[var(--text-primary)] sm:w-40">
                  {hop.label}
                </div>
                <div className="flex-1">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <motion.div
                      initial={false}
                      animate={{ width: `${widthPct}%` }}
                      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                      className={`h-full rounded-full ${
                        isActive ? 'bg-[var(--cta-bg)]' : ms >= 100 ? 'bg-[var(--branch-amber)] semantic-dot' : 'bg-[var(--border-strong)]'
                      }`}
                    />
                  </div>
                </div>
                <span className="font-mono-tabular w-14 shrink-0 text-right text-[11px] text-[var(--text-primary)]">
                  {ms} ms
                </span>
                <span className="hidden w-14 shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 text-center font-mono text-[9.5px] text-[var(--text-secondary)] sm:inline-block">
                  {ms === 0 && cacheHit ? 'SKIP' : hop.status}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Hop Breakdown */}
        <div aria-live="polite" className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Hop {String(selectedIdx + 1).padStart(2, '0')} · {current.layer}
          </div>
          <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">{current.label}</h3>
          <div className="font-mono-tabular mt-2 inline-block rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-primary)]">
            Latency: {cacheHit ? current.hitMs : current.missMs} ms
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-[var(--text-body)]">{current.detail}</p>
          <div className="mt-4 rounded-md border border-[var(--cta-bg)] bg-[var(--cta-bg)] p-3 text-[12px] text-[var(--cta-text)]">
            <strong>Fresher tip:</strong> {current.tip}
          </div>
        </div>
      </div>
    </div>
  );
}
