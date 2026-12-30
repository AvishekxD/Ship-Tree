import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ALL_NODES, CASE_STUDY_MAP, getSizeVerdict } from '../data';
import type { CaseStudyId, CompanySize } from '../types/production';

type DiffPresetId = 'startup' | 'scaleup' | 'enterprise' | 'indie' | 'yc' | 'payments' | 'hyperscale';

const PRESETS: Array<{ id: DiffPresetId; label: string }> = [
  { id: 'indie', label: 'Solo Indie SaaS' },
  { id: 'yc', label: 'Early YC Team' },
  { id: 'payments', label: 'High-Scale Payments' },
  { id: 'hyperscale', label: 'Hyper-Scale Cloud' },
  { id: 'startup', label: 'Size: Startup' },
  { id: 'scaleup', label: 'Size: Scale-up' },
  { id: 'enterprise', label: 'Size: Enterprise' },
];

function getPresetNodes(id: DiffPresetId): Set<string> {
  if (id === 'startup' || id === 'scaleup' || id === 'enterprise') {
    const out = new Set<string>();
    for (const n of ALL_NODES) {
      if (getSizeVerdict(n, id as CompanySize) === 'required') out.add(n.id);
    }
    return out;
  }
  return CASE_STUDY_MAP[id as CaseStudyId].nodeIds;
}

export function ArchDiffPanel({ onOpenNodeInGraph }: { onOpenNodeInGraph: (id: string) => void }) {
  const [leftId, setLeftId] = useState<DiffPresetId>('indie');
  const [rightId, setRightId] = useState<DiffPresetId>('payments');

  const diff = useMemo(() => {
    const leftSet = getPresetNodes(leftId);
    const rightSet = getPresetNodes(rightId);
    const onlyLeft = ALL_NODES.filter((n) => leftSet.has(n.id) && !rightSet.has(n.id));
    const onlyRight = ALL_NODES.filter((n) => !leftSet.has(n.id) && rightSet.has(n.id));
    const shared = ALL_NODES.filter((n) => leftSet.has(n.id) && rightSet.has(n.id));
    return { onlyLeft, onlyRight, shared };
  }, [leftId, rightId]);

  const leftLabel = PRESETS.find((p) => p.id === leftId)?.label ?? leftId;
  const rightLabel = PRESETS.find((p) => p.id === rightId)?.label ?? rightId;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
        <label className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
          <span>Base (A):</span>
          <select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value as DiffPresetId)}
            className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] py-1.5 pl-2.5 pr-7 font-mono text-[11.5px] text-[var(--text-primary)]"
          >
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </label>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">vs</span>
        <label className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
          <span>Compare (B):</span>
          <select
            value={rightId}
            onChange={(e) => setRightId(e.target.value as DiffPresetId)}
            className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] py-1.5 pl-2.5 pr-7 font-mono text-[11.5px] text-[var(--text-primary)]"
          >
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex flex-wrap gap-2 font-mono text-[10.5px]">
          <span className="rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-primary)]">
            Shared: {diff.shared.length}
          </span>
          <span className="rounded border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-2 py-0.5 text-[var(--status-ok-text)] semantic-dot">
            + Added in B: {diff.onlyRight.length}
          </span>
          <span className="rounded border border-[var(--status-err-border)] bg-[var(--status-err-bg)] px-2 py-0.5 text-[var(--status-err-text)] semantic-dot">
            - Only in A: {diff.onlyLeft.length}
          </span>
        </div>
      </div>

      {leftId === rightId && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-[12px] text-[var(--text-secondary)]">
          Base and Compare are the same preset ({leftLabel}). Choose a different preset to view additions and removals.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--status-err-text)] semantic-dot">
            Only in {leftLabel} ({diff.onlyLeft.length})
          </h4>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {diff.onlyLeft.length === 0 ? (
              <span className="text-[11.5px] text-[var(--text-muted)]">None</span>
            ) : diff.onlyLeft.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onOpenNodeInGraph(n.id)}
                className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
              >
                {n.title}
                <ArrowUpRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--status-ok-text)] semantic-dot">
            Added in {rightLabel} ({diff.onlyRight.length})
          </h4>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {diff.onlyRight.length === 0 ? (
              <span className="text-[11.5px] text-[var(--text-muted)]">None</span>
            ) : diff.onlyRight.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onOpenNodeInGraph(n.id)}
                className="inline-flex items-center gap-1 rounded border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-2 py-1 text-[11px] text-[var(--text-primary)] semantic-dot hover:border-[var(--text-primary)]"
              >
                {n.title}
                <ArrowUpRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Shared Core ({diff.shared.length})
          </h4>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {diff.shared.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onOpenNodeInGraph(n.id)}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-node)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
              >
                {n.shortCode}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
