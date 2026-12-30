import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { NODE_MAP } from '../data';

interface StudyPath {
  id: string;
  title: string;
  tagline: string;
  estMinPerNode: number;
  nodeIds: string[];
}

const STUDY_PATHS: StudyPath[] = [
  {
    id: 'internship',
    title: 'First Internship Ready',
    tagline: 'Master the exact Git, PR review, CI, and squad rituals you hit on Week 1.',
    estMinPerNode: 4,
    nodeIds: [
      'strat-prd', 'col-sprint', 'col-standup', 'git-ticket', 'git-local-env',
      'git-branching', 'git-code-tests', 'git-hooks', 'git-commit', 'git-push',
      'git-draft-pr', 'rev-template', 'rev-ci-gate', 'rev-peer', 'rev-lgtm-gate', 'rev-merge',
    ],
  },
  {
    id: 'backend',
    title: 'Backend Junior Path',
    tagline: 'APIs, Postgres, Redis, Expand-Contract migrations, queues, auth, and logs.',
    estMinPerNode: 5,
    nodeIds: [
      'strat-rfc', 'col-api-sync', 'git-feature-flag', 'cicd-integration', 'cicd-contract',
      'inf-gateway', 'inf-auth', 'inf-services', 'inf-db', 'inf-migration',
      'inf-cache', 'inf-queue', 'sre-logs', 'sre-metrics', 'sre-traces', 'sec-rbac',
    ],
  },
  {
    id: 'sysdesign',
    title: 'Crack System Design',
    tagline: 'High-leverage scale, edge, reliability, caching, security, and cost nodes.',
    estMinPerNode: 6,
    nodeIds: [
      'inf-dns-cdn', 'inf-waf', 'inf-gateway', 'inf-compute', 'inf-db', 'inf-migration',
      'inf-cache', 'inf-queue', 'inf-storage', 'sre-slo', 'sre-alert', 'cicd-canary',
      'cicd-rollback', 'sec-threat', 'sec-dr', 'gro-finops',
    ],
  },
  {
    id: 'devops',
    title: 'DevOps / SRE Fundamentals',
    tagline: 'CI/CD runners, containers, Terraform IaC, SLOs, war rooms, and AI guardrails.',
    estMinPerNode: 5,
    nodeIds: [
      'org-platform', 'org-sre', 'cicd-trigger', 'cicd-install', 'cicd-sast', 'cicd-sca',
      'cicd-build', 'cicd-sign', 'cicd-staging', 'cicd-canary', 'cicd-bluegreen', 'cicd-rollback',
      'inf-iac', 'sre-slo', 'sre-oncall', 'sre-warroom', 'sre-postmortem', 'sec-keys',
    ],
  },
];

export function StudyPathsPanel({
  learnedIds,
  onOpenNodeInGraph,
}: {
  learnedIds: string[];
  onOpenNodeInGraph: (id: string) => void;
}) {
  const [pathId, setPathId] = useState(STUDY_PATHS[0].id);
  const learnedSet = useMemo(() => new Set(learnedIds), [learnedIds]);
  const path = STUDY_PATHS.find((p) => p.id === pathId) ?? STUDY_PATHS[0];
  const validNodes = path.nodeIds.map((id) => NODE_MAP[id]).filter(Boolean);
  const doneCount = validNodes.filter((n) => learnedSet.has(n.id)).length;
  const remainingMin = (validNodes.length - doneCount) * path.estMinPerNode;
  const pct = validNodes.length > 0 ? Math.round((doneCount / validNodes.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {STUDY_PATHS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === pathId}
            onClick={() => setPathId(p.id)}
            className={`rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors ${
              p.id === pathId
                ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                : 'border-[var(--border-grid)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{path.title}</h3>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">{path.tagline}</p>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1 text-[var(--text-primary)]">
              {doneCount}/{validNodes.length} ({pct}%)
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {remainingMin > 0 ? `~${remainingMin} min left` : 'Complete!'}
            </span>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
          <div className="h-full bg-[var(--cta-bg)] transition-all" style={{ width: `${pct}%` }} />
        </div>

        <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {validNodes.map((node, idx) => {
            const done = learnedSet.has(node.id);
            return (
              <li key={node.id}>
                <button
                  type="button"
                  onClick={() => onOpenNodeInGraph(node.id)}
                  className={`flex w-full items-center gap-2.5 rounded-md border px-3 py-2 text-left transition-colors ${
                    done
                      ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] semantic-dot'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--text-primary)]'
                  }`}
                >
                  <span className="font-mono-tabular w-6 shrink-0 text-[10.5px] font-semibold text-[var(--text-muted)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[12px] font-semibold text-[var(--text-primary)]">{node.title}</span>
                      {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />}
                    </div>
                    <div className="truncate text-[10.5px] text-[var(--text-secondary)]">
                      ~{path.estMinPerNode}m · {node.tagline}
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
