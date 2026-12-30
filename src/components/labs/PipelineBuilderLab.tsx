import { useState } from 'react';
import { ArrowUp, ArrowDown, CheckCircle2, RotateCcw, GripVertical } from 'lucide-react';

const CORRECT_ORDER = [
  'PRD & Scope',
  'Feature Branch',
  'PR Review',
  'Unit Tests',
  'SAST & Secrets',
  'Build Image',
  'Staging Deploy',
  'E2E Smoke',
  'Canary Rollout',
  'Prod Monitoring',
];

const INITIAL_SCRAMBLED = [
  'Build Image',
  'PR Review',
  'Canary Rollout',
  'PRD & Scope',
  'E2E Smoke',
  'Feature Branch',
  'Prod Monitoring',
  'Unit Tests',
  'Staging Deploy',
  'SAST & Secrets',
];

export function PipelineBuilderLab() {
  const [items, setItems] = useState<string[]>(INITIAL_SCRAMBLED);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setChecked(false);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  const correctCount = items.filter((item, i) => item === CORRECT_ORDER[i]).length;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            Assemble the 10-Stage Production Pipeline
          </h3>
          <p className="text-[12px] text-[var(--text-secondary)]">
            Drag cards or use arrows to sort stages from earliest (01) to latest (10).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setChecked(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-3.5 py-2 text-[12px] font-semibold text-[var(--cta-text)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Check Order
          </button>
          <button
            type="button"
            onClick={() => {
              setItems(INITIAL_SCRAMBLED);
              setChecked(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Scramble
          </button>
          <button
            type="button"
            onClick={() => {
              setItems(CORRECT_ORDER);
              setChecked(true);
            }}
            className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Reveal
          </button>
        </div>
      </div>

      {checked && (
        <div className={`rounded-md border px-4 py-2.5 text-[12.5px] font-medium ${
          correctCount === CORRECT_ORDER.length
            ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] semantic-dot'
            : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
        }`}>
          Score: {correctCount} / {CORRECT_ORDER.length} stages in the exact right position.
        </div>
      )}

      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item, idx) => {
          const isRight = checked && item === CORRECT_ORDER[idx];
          const isWrong = checked && item !== CORRECT_ORDER[idx];
          return (
            <li
              key={item}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) move(dragIdx, idx);
                setDragIdx(null);
              }}
              className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2.5 transition-colors ${
                isRight
                  ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] semantic-dot'
                  : isWrong
                    ? 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] semantic-dot'
                    : 'border-[var(--border-grid)] bg-[var(--bg-panel)]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <GripVertical className="h-3.5 w-3.5 cursor-grab text-[var(--text-muted)]" aria-hidden="true" />
                <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-[12.5px] font-medium text-[var(--text-primary)]">{item}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  aria-label={`Move ${item} up`}
                  onClick={() => move(idx, idx - 1)}
                  className="rounded border border-[var(--border-subtle)] p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30"
                >
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  aria-label={`Move ${item} down`}
                  onClick={() => move(idx, idx + 1)}
                  className="rounded border border-[var(--border-subtle)] p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30"
                >
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
