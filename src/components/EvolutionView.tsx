import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, AlertTriangle, CheckCircle2, Layers } from 'lucide-react';
import { EVOLUTION_STAGES, NODE_MAP } from '../data';
import type { CompanySize } from '../types/production';

interface EvolutionViewProps {
  onOpenNodeInGraph: (nodeId: string) => void;
  onApplySizeLens: (size: Exclude<CompanySize, 'all'>) => void;
}

export function EvolutionView({ onOpenNodeInGraph, onApplySizeLens }: EvolutionViewProps) {
  const [idx, setIdx] = useState(0);
  const stage = EVOLUTION_STAGES[idx];

  return (
    <div className="geist-scroll h-full overflow-y-auto bg-[var(--bg-void)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-grid)] pb-5">
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Company Scaling Blueprint · 7 Stages
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              From 1 Solo Builder to a Global Tech Giant
            </h2>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              See exactly what engineering practices get added at each headcount, what to skip, and what breaks next.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onApplySizeLens(stage.sizeLens)}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-3.5 py-2 text-[12px] font-semibold text-[var(--cta-text)] transition-opacity hover:opacity-90"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Apply {stage.sizeLens === 'startup' ? 'Startup' : stage.sizeLens === 'scaleup' ? 'Scale-up' : 'Enterprise'} Lens to Tree
          </button>
        </div>

        {/* Interactive Timeline Rail */}
        <div className="geist-scroll mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {EVOLUTION_STAGES.map((st, i) => {
            const active = i === idx;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={active}
                onClick={() => setIdx(i)}
                className={`relative rounded-md border px-2.5 py-2 text-left transition-colors ${
                  active
                    ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border-[var(--border-grid)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-semibold">{st.stage}</span>
                  <span
                    className="semantic-dot h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? 'var(--cta-text)' : st.accent }}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-1 truncate text-[11px] font-semibold">{st.headcount}</div>
              </button>
            );
          })}
        </div>

        {/* Stage Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 space-y-5"
          >
            {/* Hero Summary + Stack Snapshot */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--text-body)]">
                    <span className="semantic-dot h-2 w-2 rounded-full" style={{ backgroundColor: stage.accent }} aria-hidden="true" />
                    Stage {stage.stage} · {stage.headcount}
                  </span>
                  <span className="font-mono text-[10.5px] text-[var(--text-muted)]">{stage.revenueHint}</span>
                </div>

                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-body)]">
                  {stage.summary}
                </p>

                <div className="mt-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--status-warn-text)] semantic-dot">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Why companies evolve past this stage
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-body)]">
                    {stage.breakingPoint}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-5">
                <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Team Shape
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {stage.teamSnapshot.map((role) => (
                      <span
                        key={role}
                        className="rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-primary)]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] p-4 font-mono text-[11.5px]">
                  <div className="mb-2 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Typical Stack Snapshot
                  </div>
                  <div className="space-y-1.5 whitespace-pre">
                    <div><span className="text-[var(--text-muted)]">git   :</span> <span className="whitespace-normal text-[var(--text-primary)]">{stage.stackSnapshot.git}</span></div>
                    <div><span className="text-[var(--text-muted)]">ci/cd :</span> <span className="whitespace-normal text-[var(--text-primary)]">{stage.stackSnapshot.ci}</span></div>
                    <div><span className="text-[var(--text-muted)]">infra :</span> <span className="whitespace-normal text-[var(--text-primary)]">{stage.stackSnapshot.infra}</span></div>
                    <div><span className="text-[var(--text-muted)]">ops   :</span> <span className="whitespace-normal text-[var(--text-primary)]">{stage.stackSnapshot.ops}</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Added NOW vs Skip for NOW */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <section className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-8">
                <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--status-ok-text)] semantic-dot">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Practices & Systems Added at This Stage ({stage.addedNow.length})
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {stage.addedNow.map((item) => {
                    const node = NODE_MAP[item.nodeId];
                    if (!node) return null;
                    return (
                      <button
                        key={item.nodeId}
                        type="button"
                        onClick={() => onOpenNodeInGraph(item.nodeId)}
                        className="group flex flex-col rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-left transition-colors hover:border-[var(--text-primary)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">{node.title}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]" aria-hidden="true" />
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                          {item.reason}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-4">
                <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  What to Safely Skip For Now
                </div>
                <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
                  Adding enterprise process too early kills speed without helping users.
                </p>
                <ul className="mt-3 space-y-1.5">
                  {stage.skipForNow.map((s) => (
                    <li
                      key={s}
                      className="rounded-md border border-dashed border-[var(--border-grid)] bg-[var(--bg-node)] px-3 py-2 font-mono text-[11px] text-[var(--text-muted)]"
                    >
                      Skip: {s}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Prev / Next */}
        <div className="mt-6 flex items-center justify-between border-t border-[var(--border-grid)] pt-5">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-2 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-4 py-2 text-[12.5px] font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Smaller Stage
          </button>

          <button
            type="button"
            onClick={() => setIdx((i) => (i + 1) % EVOLUTION_STAGES.length)}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-[12.5px] font-semibold text-[var(--cta-text)] hover:opacity-90"
          >
            {idx === EVOLUTION_STAGES.length - 1 ? 'Back to Solo Founder' : 'Scale to Next Stage'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
