import { useState } from 'react';
import { Check, Copy, AlertTriangle } from 'lucide-react';

const BLAME_WORDS = ['careless', 'forgot', 'fault', 'blame', 'more careful', 'junior messed up', 'pay attention'];

export function PostMortemLab() {
  const [title, setTitle] = useState('INC-204: Checkout 5xx spike after v3.5.0');
  const [trigger, setTrigger] = useState('Unbounded Safari retry loop exhausted Stripe webhook worker pool.');
  const [systemGap, setSystemGap] = useState('CI lacked a load test for burst retries and canary auto-abort was disabled.');
  const [actionItem, setActionItem] = useState('[SRE-112] Enable canary auto-rollback when 5xx > 1% for 90s.');
  const [copied, setCopied] = useState(false);

  const combined = `${trigger} ${systemGap} ${actionItem}`.toLowerCase();
  const blameWarning = BLAME_WORDS.find((w) => combined.includes(w));

  const markdown = `# Blameless Post-Mortem: ${title}

## Timeline (UTC)
- 14:12 Alert fired: checkout-api 5xx > 4%
- 14:14 War room #inc-204 opened; feature flag flipped OFF
- 14:16 Error rate recovered to 0.02% (MTTR: 4m)

## Trigger
${trigger}

## Systemic Gap
${systemGap}

## Prevention Action Item
- [ ] ${actionItem}
`;

  const copyMd = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-3.5 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-6">
        <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
          Draft Blameless Post-Mortem
        </div>

        <label className="block">
          <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">Incident Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] px-3 py-2 text-[12.5px] text-[var(--text-primary)]"
          />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">Trigger (facts, not people)</span>
          <textarea
            rows={2}
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] px-3 py-2 text-[12.5px] text-[var(--text-primary)]"
          />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">Systemic Gap (which guardrail missed?)</span>
          <textarea
            rows={2}
            value={systemGap}
            onChange={(e) => setSystemGap(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] px-3 py-2 text-[12.5px] text-[var(--text-primary)]"
          />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">Owned Prevention Ticket</span>
          <textarea
            rows={2}
            value={actionItem}
            onChange={(e) => setActionItem(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] px-3 py-2 text-[12.5px] text-[var(--text-primary)]"
          />
        </label>

        {blameWarning ? (
          <div className="flex items-start gap-2 rounded-md border border-[var(--status-err-border)] bg-[var(--status-err-bg)] px-3 py-2 text-[12px] text-[var(--status-err-text)] semantic-dot">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Detected blaming phrase "{blameWarning}". Replace it with a guardrail or automated check!</span>
          </div>
        ) : (
          <div className="rounded-md border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-3 py-2 text-[12px] text-[var(--status-ok-text)] semantic-dot">
            Blameless check passed: focuses cleanly on systems & owned fixes.
          </div>
        )}
      </div>

      <div className="flex flex-col overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] lg:col-span-6">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3.5 py-2.5">
          <span className="font-mono text-[11px] text-[var(--text-primary)]">postmortem-inc-204.md</span>
          <button
            type="button"
            onClick={copyMd}
            className="inline-flex items-center gap-1 rounded bg-[var(--cta-bg)] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[var(--cta-text)]"
          >
            {copied ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy Markdown'}
          </button>
        </div>
        <pre className="geist-scroll flex-1 overflow-auto p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-body)]">
          <code>{markdown}</code>
        </pre>
      </div>
    </div>
  );
}
