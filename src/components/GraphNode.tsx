import { memo } from 'react';
import { Check } from 'lucide-react';
import { ICON_MAP } from '../lib/icons';
import type { PositionedNode } from '../lib/layout';
import type { InfraHint } from '../data/enrichment';
import type { BlastRadius, SizeVerdict } from '../types/production';

interface GraphNodeProps {
  pos: PositionedNode;
  accent: string;
  selected: boolean;
  dimmed: boolean;
  learned: boolean;
  highlighted: boolean;
  sizeVerdict: SizeVerdict | null;
  blastRadius?: BlastRadius;
  showBlastBadge?: boolean;
  infraHint?: InfraHint;
  onSelect: (id: string) => void;
}

const BLAST_STYLE: Record<BlastRadius, string> = {
  Outage: 'border-[var(--blast-red)]/55 bg-[var(--bg-void)] text-[var(--blast-red)]',
  'Data Breach': 'border-[var(--blast-amber)]/55 bg-[var(--bg-void)] text-[var(--blast-amber)]',
  'Double Charge': 'border-[var(--blast-orange)]/55 bg-[var(--bg-void)] text-[var(--blast-orange)]',
  'Cloud Waste': 'border-[var(--blast-sky)]/55 bg-[var(--bg-void)] text-[var(--blast-sky)]',
  'Bad UX': 'border-[var(--border-strong)] bg-[var(--bg-void)] text-[var(--text-body)]',
  Burnout: 'border-[var(--blast-pink)]/55 bg-[var(--bg-void)] text-[var(--blast-pink)]',
  'Slow Shipping': 'border-[var(--border-grid)] bg-[var(--bg-void)] text-[var(--text-secondary)]',
};

const VERDICT_LABEL: Record<SizeVerdict, string> = {
  required: 'REQ',
  recommended: 'REC',
  optional: 'OPT',
};

const VERDICT_CLASS: Record<SizeVerdict, string> = {
  required: 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]',
  recommended: 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-body)]',
  optional: 'border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]',
};

/**
 * Pure GPU-composited node button (zero Framer Motion per-node spring overhead),
 * keeping panning, zooming, and culling silky smooth at 60fps across all 4 layouts.
 */
export const GraphNode = memo(function GraphNode({
  pos,
  accent,
  selected,
  dimmed,
  learned,
  highlighted,
  sizeVerdict,
  blastRadius,
  showBlastBadge,
  infraHint,
  onSelect,
}: GraphNodeProps) {
  const { node, x, y, width, height } = pos;
  const Icon = ICON_MAP[node.icon];

  const hoverTitle = infraHint
    ? `${node.title} | p99: ${infraHint.latency} | Cost trap: ${infraHint.costTrap}`
    : undefined;

  const blastPill =
    showBlastBadge && blastRadius ? (
      <span
        title={`Failure risk: ${blastRadius}`}
        className={`semantic-dot node-detail-chip pointer-events-none absolute -top-2 right-1.5 z-10 rounded-full border px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-wide ${BLAST_STYLE[blastRadius]}`}
      >
        <span className="visually-hidden">Risk: </span>
        {blastRadius}
      </span>
    ) : null;

  const infraChip = infraHint ? (
    <span
      title={hoverTitle}
      className="node-detail-chip pointer-events-none absolute right-1.5 -bottom-2 z-10 rounded border border-[var(--border-grid)] bg-[var(--bg-panel)] px-1 py-[1px] font-mono text-[8px] font-medium text-[var(--text-secondary)]"
    >
      {infraHint.latency}
    </span>
  ) : null;

  const isOptionalAtSize = sizeVerdict === 'optional';
  const baseOpacity = dimmed ? 0.2 : isOptionalAtSize ? 0.55 : 1;

  const focusRing = selected
    ? 'border-[var(--text-primary)] bg-[var(--bg-node-active)] shadow-[0_0_0_1px_var(--text-primary)]'
    : highlighted
      ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
      : 'border-[var(--border-grid)] bg-[var(--bg-node)] hover:border-[var(--text-primary)] hover:bg-[var(--bg-elevated)]';

  const posStyle: React.CSSProperties = {
    left: 0,
    top: 0,
    width,
    height,
    transform: `translate3d(${x}px, ${y}px, 0)`,
    opacity: baseOpacity,
    transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease',
  };

  if (node.shape === 'circle') {
    return (
      <button
        type="button"
        title={hoverTitle}
        onClick={() => onSelect(node.id)}
        aria-pressed={selected}
        style={posStyle}
        className="group pointer-events-auto absolute flex items-center gap-2 text-left"
      >
        {blastPill}
        {infraChip}
        <span
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            selected
              ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
              : 'border-[var(--border-grid)] bg-[var(--bg-node)] text-[var(--text-primary)] group-hover:border-[var(--text-primary)]'
          }`}
        >
          <span
            className="semantic-dot absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg-void)]"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>

        <span className={`flex min-w-0 flex-1 flex-col justify-center rounded-md border px-2 py-1.5 transition-colors ${focusRing}`}>
          <span className="flex items-center justify-between gap-1">
            <span className="font-mono-tabular truncate text-[9.5px] uppercase tracking-wider text-[var(--text-muted)]">
              {node.shortCode} · ROLE
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {sizeVerdict && (
                <span className={`rounded border px-1 py-0.2 font-mono text-[8.5px] font-semibold leading-tight ${VERDICT_CLASS[sizeVerdict]}`}>
                  {VERDICT_LABEL[sizeVerdict]}
                </span>
              )}
              {learned && (
                <Check className="h-3 w-3 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-label="Learned" />
              )}
            </span>
          </span>
          <span className="truncate text-[11.5px] font-semibold text-[var(--text-primary)]">{node.title}</span>
          <span className="node-tagline line-clamp-1 text-[10px] text-[var(--text-secondary)]">{node.tagline}</span>
        </span>
      </button>
    );
  }

  if (node.shape === 'pill') {
    return (
      <button
        type="button"
        title={hoverTitle}
        onClick={() => onSelect(node.id)}
        aria-pressed={selected}
        style={posStyle}
        className={`group pointer-events-auto absolute flex items-center gap-2 rounded-full border px-3 text-left transition-colors ${focusRing}`}
      >
        {blastPill}
        {infraChip}
        <span
          className="semantic-dot flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)]"
          style={{ color: accent }}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1">
            <span className="truncate text-[11.5px] font-semibold text-[var(--text-primary)]">{node.title}</span>
            {learned && (
              <Check className="h-3 w-3 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-label="Learned" />
            )}
          </span>
          <span className="node-tagline line-clamp-1 text-[10px] text-[var(--text-secondary)]">{node.tagline}</span>
        </span>
        {sizeVerdict ? (
          <span className={`shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[8.5px] font-semibold ${VERDICT_CLASS[sizeVerdict]}`}>
            {VERDICT_LABEL[sizeVerdict]}
          </span>
        ) : (
          node.statusTag && (
            <span className="font-mono-tabular shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-1.5 py-0.5 text-[9px] uppercase text-[var(--text-secondary)]">
              {node.statusTag}
            </span>
          )
        )}
      </button>
    );
  }

  if (node.shape === 'diamond') {
    return (
      <button
        type="button"
        title={hoverTitle}
        onClick={() => onSelect(node.id)}
        aria-pressed={selected}
        style={posStyle}
        className={`group pointer-events-auto absolute flex items-center gap-2.5 rounded-[6px] border border-dashed px-2.5 text-left transition-colors ${focusRing}`}
      >
        {blastPill}
        {infraChip}
        <span
          className={`relative flex h-8 w-8 shrink-0 rotate-45 items-center justify-center rounded-[4px] border transition-colors ${
            selected
              ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
              : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-primary)] group-hover:border-[var(--text-primary)]'
          }`}
        >
          <Icon className="h-3.5 w-3.5 -rotate-45 semantic-stroke" style={!selected ? { color: accent } : undefined} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 pl-0.5">
          <span className="flex items-center justify-between gap-1">
            <span className="font-mono-tabular truncate text-[9.5px] uppercase tracking-wider text-[var(--text-muted)]">
              ◆ {node.shortCode} · {node.statusTag ?? 'GATE'}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {sizeVerdict && (
                <span className={`rounded border px-1 font-mono text-[8.5px] font-semibold leading-tight ${VERDICT_CLASS[sizeVerdict]}`}>
                  {VERDICT_LABEL[sizeVerdict]}
                </span>
              )}
              {learned && (
                <Check className="h-3 w-3 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-label="Learned" />
              )}
            </span>
          </span>
          <span className="block truncate text-[11.5px] font-semibold text-[var(--text-primary)]">{node.title}</span>
          <span className="node-tagline line-clamp-1 text-[10px] text-[var(--text-secondary)]">{node.tagline}</span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      title={hoverTitle}
      onClick={() => onSelect(node.id)}
      aria-pressed={selected}
      style={posStyle}
      className={`group pointer-events-auto absolute flex flex-col justify-between rounded-[6px] border p-2 text-left transition-colors ${focusRing}`}
    >
      {blastPill}
      {infraChip}
      <div className="flex items-center justify-between gap-1.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className="semantic-dot h-1.5 w-1.5 shrink-0 rounded-[1px]"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          <span className="font-mono-tabular truncate text-[9.5px] uppercase tracking-wider text-[var(--text-muted)]">
            {node.shortCode}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {sizeVerdict ? (
            <span className={`rounded border px-1 font-mono text-[8.5px] font-semibold leading-tight ${VERDICT_CLASS[sizeVerdict]}`}>
              {VERDICT_LABEL[sizeVerdict]}
            </span>
          ) : (
            node.fresherEssential && (
              <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-1 py-0.5 font-mono text-[8.5px] uppercase text-[var(--text-secondary)]">
                Core
              </span>
            )
          )}
          {learned && (
            <Check className="h-3 w-3 text-[var(--status-ok-text)] semantic-dot" aria-label="Learned" />
          )}
          <Icon className="h-3.5 w-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]" aria-hidden="true" />
        </span>
      </div>

      <div className="min-w-0">
        <div className="truncate text-[12px] font-semibold leading-tight text-[var(--text-primary)]">
          {node.title}
        </div>
        <div className="node-tagline mt-0.5 line-clamp-1 text-[10px] text-[var(--text-secondary)]">
          {node.tagline}
        </div>
      </div>
    </button>
  );
});
