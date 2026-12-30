import { useState } from 'react';
import { CheckCircle2, RotateCcw, Award } from 'lucide-react';
import { NODE_MAP } from '../../data';

interface InterviewPrompt {
  id: string;
  title: string;
  level: string;
  prompt: string;
  requiredNodeIds: string[];
  candidateNodeIds: string[];
  rubricNote: string;
}

const PROMPTS: InterviewPrompt[] = [
  {
    id: 'checkout-idem',
    title: 'Prevent Double-Charge on Checkout',
    level: 'Junior / Mid',
    prompt: 'Users tap Pay twice on spotty mobile networks. Select every production building block required to guarantee safe payment processing and fast recovery.',
    requiredNodeIds: ['inf-auth', 'inf-cache', 'inf-db', 'inf-queue', 'sre-alert', 'cicd-rollback'],
    candidateNodeIds: ['inf-cache', 'des-tokens', 'inf-auth', 'cicd-rollback', 'gro-changelog', 'inf-db', 'strat-okrs', 'inf-queue', 'sre-alert'],
    rubricNote: 'Strong answers combine idempotency locks in Redis, ACID DB transactions, async Kafka/SQS receipts, AuthZ checks, alert burn thresholds, and instant rollback.',
  },
  {
    id: 'zero-dt-schema',
    title: 'Zero-Downtime DB Rename',
    level: 'Mid / Senior',
    prompt: 'Your 500k-user Postgres table needs to rename column "name" to "full_name" with zero 500 errors during rolling deploy.',
    requiredNodeIds: ['inf-migration', 'git-feature-flag', 'cicd-staging', 'cicd-canary', 'sre-metrics', 'cicd-rollback'],
    candidateNodeIds: ['des-a11y', 'inf-migration', 'cicd-canary', 'sec-pentest', 'git-feature-flag', 'sre-metrics', 'gro-sunset', 'cicd-staging', 'cicd-rollback'],
    rubricNote: 'Expand-Contract migration + feature flag + staging + canary monitoring + rollback lets v1 and v2 pods coexist safely.',
  },
  {
    id: 'url-shortener',
    title: 'Scale a URL Shortener',
    level: 'System Design',
    prompt: 'Design a global link shortener handling 50k redirects/sec with low latency, abuse protection, and durable analytics.',
    requiredNodeIds: ['inf-dns-cdn', 'inf-waf', 'inf-gateway', 'inf-cache', 'inf-db', 'inf-queue'],
    candidateNodeIds: ['inf-gateway', 'col-demo-retro', 'inf-dns-cdn', 'inf-queue', 'des-proto', 'inf-cache', 'inf-waf', 'ai-evals', 'inf-db'],
    rubricNote: 'CDN + WAF rate-limits protect the edge, Redis caches hot keys under 2ms, Postgres stores canonical mappings, and Kafka/SQS buffers click analytics asynchronously.',
  },
  {
    id: 'ai-pr-safety',
    title: 'Safe AI Coding Agent Pipeline',
    level: 'AI-Native 2026',
    prompt: 'Your org lets AI coding agents open PRs. Pick the exact guardrails needed so agents speed delivery without shipping secrets or broken deps.',
    requiredNodeIds: ['ai-spec', 'ai-sandbox', 'ai-evals', 'ai-sec-scan', 'ai-human-review', 'rev-ci-gate'],
    candidateNodeIds: ['ai-sandbox', 'des-crit', 'ai-evals', 'rev-ci-gate', 'gro-finops', 'ai-spec', 'ai-human-review', 'strat-ceo', 'ai-sec-scan'],
    rubricNote: 'Clear specs, isolated sandbox branches, automated evals, slopsquatting/secret scans, branch protection CI gates, and human review keep AI agents safe.',
  },
];

export function InterviewSimLab() {
  const [promptIdx, setPromptIdx] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [scored, setScored] = useState(false);

  const current = PROMPTS[promptIdx];

  const toggle = (id: string) => {
    setScored(false);
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const switchPrompt = (i: number) => {
    setPromptIdx(i);
    setPicked(new Set());
    setScored(false);
  };

  const hitCount = current.requiredNodeIds.filter((id) => picked.has(id)).length;
  const extraWrong = Array.from(picked).filter((id) => !current.requiredNodeIds.includes(id)).length;
  const missing = current.requiredNodeIds.filter((id) => !picked.has(id));
  const pct = Math.max(0, Math.round(((hitCount - extraWrong * 0.5) / current.requiredNodeIds.length) * 100));

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {PROMPTS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={i === promptIdx}
            onClick={() => switchPrompt(i)}
            className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
              i === promptIdx
                ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                : 'border border-[var(--border-grid)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 space-y-4">
        <div>
          <span className="font-mono rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
            {current.level}
          </span>
          <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{current.title}</h3>
          <p className="mt-1 text-[13px] text-[var(--text-body)]">{current.prompt}</p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {current.candidateNodeIds.map((nid) => {
            const node = NODE_MAP[nid];
            if (!node) return null;
            const on = picked.has(nid);
            const isReq = current.requiredNodeIds.includes(nid);
            const okState = scored && on && isReq;
            const badState = scored && on && !isReq;
            return (
              <button
                key={nid}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(nid)}
                className={`rounded-md border px-3 py-2.5 text-left transition-colors ${
                  okState
                    ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--text-primary)] semantic-dot'
                    : badState
                      ? 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] text-[var(--status-err-text)] semantic-dot'
                      : on
                        ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                        : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-body)] hover:border-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[9.5px] opacity-75">{node.shortCode}</span>
                  {okState && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />}
                </div>
                <div className="mt-0.5 text-[12px] font-semibold">{node.title}</div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={picked.size === 0}
            onClick={() => setScored(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-[12px] font-semibold text-[var(--cta-text)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Score Architecture
          </button>
          <button
            type="button"
            onClick={() => switchPrompt(promptIdx)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Picks
          </button>
          {picked.size === 0 && (
            <span className="text-[11.5px] text-[var(--text-muted)]">Pick at least one building block first.</span>
          )}
        </div>

        {scored && (
          <div aria-live="polite" className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-code)] p-4 text-[12.5px] space-y-2">
            <div className="font-mono font-semibold text-[var(--text-primary)]">
              Score: {pct}% ({hitCount}/{current.requiredNodeIds.length} required picked, {extraWrong} unnecessary)
            </div>
            {missing.length > 0 && (
              <div className="text-[var(--status-warn-text)] semantic-dot">
                Missing: {missing.map((id) => NODE_MAP[id]?.title).join(', ')}
              </div>
            )}
            <p className="text-[var(--text-secondary)]">{current.rubricNote}</p>
          </div>
        )}
      </div>
    </div>
  );
}
