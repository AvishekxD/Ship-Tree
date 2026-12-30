import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import { WALKTHROUGH, PHASE_MAP, NODE_MAP, getSizeVerdict, SIZE_META } from '../data';
import { ICON_MAP } from '../lib/icons';
import { RichText } from './RichText';
import type { CompanySize } from '../types/production';

interface WalkthroughViewProps {
  onOpenNodeInGraph: (nodeId: string) => void;
  companySize: CompanySize;
}

const SIZE_STEP_NOTE: Record<Exclude<CompanySize, 'all'>, Record<'required' | 'recommended' | 'optional', string>> = {
  startup: {
    required: 'Must-do even at a tiny Startup: fast, lightweight, zero ceremony.',
    recommended: 'Keep it lean (5-minute Slack note or simple checklist).',
    optional: 'Usually overkill at 3 to 15 devs: substitute a quick peer ping or skip until traffic grows.',
  },
  scaleup: {
    required: 'Standard expectation across 20 to 200 person engineering orgs.',
    recommended: 'Strongly advised once multiple squads touch shared repos or databases.',
    optional: 'Add when compliance buyers or launch velocity start hurting.',
  },
  enterprise: {
    required: 'Mandatory audited guardrail at 500+ engineer enterprise scale.',
    recommended: 'Expected across core revenue, auth, and regulated systems.',
    optional: 'Enforced as part of defense in depth.',
  },
};

export function WalkthroughView({ onOpenNodeInGraph, companySize }: WalkthroughViewProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = WALKTHROUGH[stepIdx];
  const phase = PHASE_MAP[current.phaseId];
  const node = NODE_MAP[current.nodeId];
  const Icon = node ? ICON_MAP[node.icon] : null;
  const pct = Math.round(((stepIdx + 1) / WALKTHROUGH.length) * 100);
  const verdict = node ? getSizeVerdict(node, companySize) : null;

  return (
    <div className="geist-scroll h-full overflow-y-auto bg-[var(--bg-void)]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-grid)] pb-5">
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Guided A to Z Story · 16 Steps
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Follow One Feature From Idea to Production
            </h2>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              Scenario: <span className="font-mono text-[var(--text-primary)]">ENG-412</span>: Dark-mode checkout contrast + idempotent payment retry protection.
            </p>
          </div>
          <span className="font-mono-tabular rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-primary)]">
            Step {String(current.step).padStart(2, '0')} / {WALKTHROUGH.length} ({pct}%)
          </span>
        </div>

        <div
          className="geist-scroll mt-5 flex items-center gap-1.5 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Walkthrough steps"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              setStepIdx((i) => (i + 1) % WALKTHROUGH.length);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setStepIdx((i) => (i - 1 + WALKTHROUGH.length) % WALKTHROUGH.length);
            }
          }}
        >
          {WALKTHROUGH.map((s, idx) => {
            const active = idx === stepIdx;
            const past = idx < stepIdx;
            return (
              <button
                key={s.step}
                id={`wt-tab-${s.step}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`wt-panel-${s.step}`}
                onClick={() => setStepIdx(idx)}
                className={`font-mono-tabular flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                  active
                    ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] font-semibold text-[var(--cta-text)]'
                    : past
                      ? 'border-[var(--border-grid)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-muted)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="semantic-dot h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: active ? 'var(--cta-text)' : PHASE_MAP[s.phaseId].accent }}
                  aria-hidden="true"
                />
                {String(s.step).padStart(2, '0')}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={current.step}
            id={`wt-panel-${current.step}`}
            role="tabpanel"
            aria-labelledby={`wt-tab-${current.step}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12"
          >
            <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--text-body)]">
                  <span className="semantic-dot h-2 w-2 rounded-[2px]" style={{ backgroundColor: phase.accent }} aria-hidden="true" />
                  Phase {phase.index} · {phase.shortTitle}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Actor: {current.actor}
                </span>
                {companySize !== 'all' && verdict && (
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase ${
                      verdict === 'required'
                        ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                        : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {SIZE_META[companySize].label}: {verdict}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-3">
                {Icon && (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)]">
                    <Icon className="h-4.5 w-4.5 text-[var(--text-primary)]" aria-hidden="true" />
                  </span>
                )}
                <h3 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {current.headline}
                </h3>
              </div>

              <p className="mt-4 text-[14px] leading-relaxed text-[var(--text-body)]">
                <RichText text={current.story} />
              </p>

              {companySize !== 'all' && verdict && (
                <div className="mt-4 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[12px] text-[var(--text-body)]">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    At {SIZE_META[companySize].label} scale ({SIZE_META[companySize].team}):{' '}
                  </span>
                  {SIZE_STEP_NOTE[companySize][verdict]}
                </div>
              )}

              <div className="mt-6 rounded-md border border-[var(--cta-bg)] bg-[var(--cta-bg)] p-3.5 text-[var(--cta-text)]">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Junior Takeaway
                </div>
                <p className="mt-1 text-[13px] font-medium leading-snug">
                  {current.juniorTakeaway}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)]">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3.5 py-2">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-grid)]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-grid)]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-grid)]" />
                  </div>
                  <span className="font-mono text-[10.5px] text-[var(--text-secondary)]">
                    {current.snippetLabel}
                  </span>
                </div>
                <pre className="geist-scroll overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-body)]">
                  <code>{current.snippet}</code>
                </pre>
              </div>

              <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Connected Node in Tree
                </div>
                <div className="mt-1 text-[14px] font-semibold text-[var(--text-primary)]">{node?.title}</div>
                <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">{node?.tagline}</p>
                <button
                  type="button"
                  onClick={() => onOpenNodeInGraph(current.nodeId)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--cta-bg)] hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)]"
                >
                  Inspect on ShipTree
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>

        <div className="mt-6 flex items-center justify-between border-t border-[var(--border-grid)] pt-5">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-2 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-4 py-2 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Previous Step
          </button>

          <button
            type="button"
            onClick={() => setStepIdx((i) => (i + 1) % WALKTHROUGH.length)}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-[12.5px] font-semibold text-[var(--cta-text)] transition-opacity hover:opacity-90"
          >
            {stepIdx === WALKTHROUGH.length - 1 ? 'Restart Story' : 'Next Step'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
