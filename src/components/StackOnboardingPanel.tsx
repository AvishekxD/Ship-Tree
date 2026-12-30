import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { downloadBlob } from '../lib/storage';

const TOOL_GROUPS = [
  { group: 'Planning & Docs', items: ['Linear', 'Jira', 'Notion', 'Figma', 'Slack'] },
  { group: 'Git & CI/CD', items: ['GitHub Actions', 'GitLab CI', 'Buildkite', 'Playwright', 'Vitest'] },
  { group: 'Hosting & Infra', items: ['Vercel', 'AWS', 'Terraform', 'Docker', 'Kubernetes'] },
  { group: 'Data & Cache', items: ['Postgres', 'Neon', 'Supabase', 'Redis', 'Kafka'] },
  { group: 'Observability & Security', items: ['Sentry', 'Datadog', 'Grafana', 'PagerDuty', 'Snyk / Trivy'] },
];

const TOOL_NODE_MAP: Record<string, string> = {
  Linear: 'git-ticket',
  Jira: 'git-ticket',
  Notion: 'strat-prd',
  Figma: 'des-handoff',
  Slack: 'col-async',
  'GitHub Actions': 'cicd-trigger',
  'GitLab CI': 'cicd-trigger',
  Buildkite: 'cicd-trigger',
  Playwright: 'cicd-e2e',
  Vitest: 'cicd-unit',
  Vercel: 'cicd-preview',
  AWS: 'inf-compute',
  Terraform: 'inf-iac',
  Docker: 'cicd-build',
  Kubernetes: 'inf-compute',
  Postgres: 'inf-db',
  Neon: 'inf-db',
  Supabase: 'inf-auth',
  Redis: 'inf-cache',
  Kafka: 'inf-queue',
  Sentry: 'sre-logs',
  Datadog: 'sre-metrics',
  Grafana: 'sre-metrics',
  PagerDuty: 'sre-oncall',
  'Snyk / Trivy': 'cicd-sca',
};

export function StackOnboardingPanel() {
  const [teamName, setTeamName] = useState('Acme Product Engineering');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(['Linear', 'Figma', 'Slack', 'GitHub Actions', 'Vitest', 'Vercel', 'Postgres', 'Redis', 'Sentry'])
  );
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const toggle = (tool: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tool)) next.delete(tool);
      else next.add(tool);
      return next;
    });
  };

  const markdown = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://shiptree.app/';
    const lines = [
      `# ${teamName}: Engineering Onboarding`,
      ``,
      `Welcome! This map links our real stack straight to interactive ShipTree walkthroughs.`,
      ``,
    ];
    for (const grp of TOOL_GROUPS) {
      const active = grp.items.filter((i) => selected.has(i));
      if (active.length === 0) continue;
      lines.push(`## ${grp.group}`);
      for (const tool of active) {
        const nid = TOOL_NODE_MAP[tool];
        lines.push(`- **${tool}** ([open in ShipTree](${base}?node=${nid}))`);
      }
      lines.push('');
    }
    lines.push(
      `## Day 1 Checklist`,
      `- [ ] Run tests locally and ship one tiny README/typo PR through full CI + peer review.`,
      `- [ ] Bookmark dashboards, alert channels, and incident runbooks.`,
      `- [ ] Shadow one PR review and read the most recent blameless post-mortem.`,
      ``
    );
    return lines.join('\n');
  }, [teamName, selected]);

  const copyMd = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-4 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-6">
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Team / Company Name</span>
          <input
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] px-3 py-2 text-[12.5px] text-[var(--text-primary)]"
          />
        </label>

        {TOOL_GROUPS.map((grp) => (
          <div key={grp.group}>
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">{grp.group}</div>
            <div className="flex flex-wrap gap-1.5">
              {grp.items.map((tool) => {
                const on = selected.has(tool);
                return (
                  <button
                    key={tool}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(tool)}
                    className={`rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                      on
                        ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tool}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3.5 py-2.5">
          <span className="font-mono text-[11px] text-[var(--text-primary)]">ONBOARDING.md</span>
          <span role="status" aria-live="polite" className="visually-hidden">
            {copied ? 'Copied ONBOARDING.md' : ''}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyMd}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[10.5px] text-[var(--text-primary)]"
            >
              {copied ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([markdown], { type: 'text/markdown' }), 'ONBOARDING.md')}
              className="inline-flex items-center gap-1 rounded bg-[var(--cta-bg)] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[var(--cta-text)]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              Download
            </button>
          </div>
        </div>
        <pre className="geist-scroll min-h-[340px] flex-1 overflow-auto p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-body)]">
          <code>{markdown}</code>
        </pre>
      </div>
    </div>
  );
}
