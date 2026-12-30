import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertTriangle } from 'lucide-react';
import type { CompanySize } from '../../types/production';

type StrategyId = 'trunk' | 'github' | 'gitflow';

interface StrategySpec {
  id: StrategyId;
  name: string;
  bestFor: string;
  deployCadence: string;
  summary: string;
  pros: string[];
  cons: string[];
  branches: Array<{ name: string; y: number; color: string; path: string; commits: Array<[number, number]> }>;
}

const STRATEGIES: StrategySpec[] = [
  {
    id: 'trunk',
    name: 'Trunk-Based Dev',
    bestFor: 'High-velocity SaaS, startups, elite DevOps teams',
    deployCadence: 'Multiple times per day',
    summary: 'Everyone integrates tiny short-lived branches (under 1 to 2 days) directly into main behind feature flags. Keeps merge conflicts tiny and deploys continuous.',
    pros: ['Zero painful month-end merge conflicts', 'Fastest feedback & CI verification', 'Pairs naturally with feature flags & canary rollouts'],
    cons: ['Requires solid automated tests & CI safety net', 'Needs discipline to slice large features safely'],
    branches: [
      { name: 'main', y: 70, color: 'var(--branch-green)', path: 'M 90 70 L 620 70', commits: [[130, 70], [230, 70], [340, 70], [450, 70], [560, 70]] },
      { name: 'feat/a', y: 120, color: '#3b82f6', path: 'M 130 70 C 155 70, 155 120, 180 120 L 200 120 C 215 120, 215 70, 230 70', commits: [[188, 120]] },
      { name: 'feat/b', y: 165, color: 'var(--branch-orange)', path: 'M 280 70 C 300 70, 300 165, 325 165 L 405 165 C 425 165, 425 70, 450 70', commits: [[340, 165], [395, 165]] },
      { name: 'flag-off', y: 120, color: 'var(--branch-purple)', path: 'M 450 70 C 470 70, 470 120, 495 120 L 520 120 C 540 120, 540 70, 560 70', commits: [[508, 120]] },
    ],
  },
  {
    id: 'github',
    name: 'GitHub Flow',
    bestFor: 'Most web apps, small to mid squads (5 to 80 devs)',
    deployCadence: 'Daily to weekly',
    summary: 'Simple two-tier model: main is always deployable. Open a feature branch, raise a PR with preview URL + checks + peer review, merge to main, and deploy immediately.',
    pros: ['Super intuitive for freshers on Day 1', 'Every change gets PR preview & CODEOWNERS review', 'Minimal branch bookkeeping'],
    cons: ['Gets tricky if supporting 3 pinned software versions at once', 'Without flags, big features wait on long PRs'],
    branches: [
      { name: 'main', y: 70, color: 'var(--branch-green)', path: 'M 90 70 L 620 70', commits: [[120, 70], [320, 70], [540, 70]] },
      { name: 'pr/ui', y: 130, color: 'var(--blast-pink)', path: 'M 120 70 C 145 70, 150 130, 180 130 L 270 130 C 295 130, 300 70, 320 70', commits: [[190, 130], [230, 130], [270, 130]] },
      { name: 'pr/api', y: 180, color: 'var(--branch-amber)', path: 'M 250 70 C 275 70, 290 180, 330 180 L 490 180 C 515 180, 520 70, 540 70', commits: [[350, 180], [420, 180], [480, 180]] },
    ],
  },
  {
    id: 'gitflow',
    name: 'GitFlow',
    bestFor: 'Versioned SDKs, mobile binaries, regulated batch releases',
    deployCadence: 'Weekly, monthly, or quarterly',
    summary: 'Strict multi-branch model separating production tags (main), integration (develop), scheduled release/* stabilization branches, feature/* work, and urgent hotfix/* patches.',
    pros: ['Clear isolation for scheduled versioned releases (v2.4, v3.0)', 'Supports patching older released versions safely'],
    cons: ['Heavy cognitive load for juniors', 'Slow feedback loops and painful back-merges'],
    branches: [
      { name: 'main', y: 55, color: 'var(--branch-green)', path: 'M 90 55 L 620 55', commits: [[110, 55], [460, 55], [585, 55]] },
      { name: 'hotfix', y: 95, color: 'var(--blast-red)', path: 'M 460 55 C 480 55, 480 95, 505 95 L 545 95 C 565 95, 565 55, 585 55', commits: [[525, 95]] },
      { name: 'release/*', y: 135, color: 'var(--branch-amber)', path: 'M 330 175 C 355 175, 355 135, 385 135 L 430 135 C 445 135, 445 55, 460 55', commits: [[398, 135]] },
      { name: 'develop', y: 175, color: '#3b82f6', path: 'M 90 175 L 620 175', commits: [[140, 175], [270, 175], [330, 175], [585, 175]] },
      { name: 'feature/*', y: 215, color: 'var(--branch-purple)', path: 'M 140 175 C 165 175, 165 215, 190 215 L 235 215 C 255 215, 255 175, 270 175', commits: [[212, 215]] },
    ],
  },
];

const RECOMMENDED_FOR_SIZE: Record<CompanySize, StrategyId> = {
  all: 'trunk',
  startup: 'github',
  scaleup: 'trunk',
  enterprise: 'gitflow',
};

export function GitStrategyLab({ companySize = 'all' }: { companySize?: CompanySize }) {
  const recommended = RECOMMENDED_FOR_SIZE[companySize];
  const [activeId, setActiveId] = useState<StrategyId>(recommended);
  useEffect(() => {
    setActiveId(RECOMMENDED_FOR_SIZE[companySize]);
  }, [companySize]);
  const active = STRATEGIES.find((s) => s.id === activeId)!;

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {STRATEGIES.map((s) => {
          const isCurrent = s.id === activeId;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={isCurrent}
              onClick={() => setActiveId(s.id)}
              className={`relative rounded-md border px-3.5 py-2 text-[12.5px] font-medium transition-colors ${
                isCurrent
                  ? 'border-[var(--cta-bg)] text-[var(--cta-text)]'
                  : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isCurrent && (
                <motion.span
                  layoutId="git-strategy-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-[5px] bg-[var(--cta-bg)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {s.name}
                {companySize !== 'all' && s.id === recommended && (
                  <span className="rounded bg-[var(--status-ok-bg)] px-1 py-0.5 font-mono text-[8.5px] font-semibold uppercase text-[var(--status-ok-text)] semantic-dot">
                    Rec
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {/* Animated Branch SVG Diagram */}
          <div className="overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-mono font-semibold text-[var(--text-primary)]">{active.name} Branch Flow</span>
              <span className="font-mono text-[var(--text-muted)]">Deploy cadence: {active.deployCadence}</span>
            </div>
            <svg viewBox="0 0 660 245" className="w-full h-auto" role="img" aria-label={`${active.name} branching diagram`}>
              {active.branches.map((b, i) => (
                <g key={b.name}>
                  <text
                    x="10"
                    y={b.y + 4}
                    fontSize="11"
                    fontFamily="Geist Mono, monospace"
                    fill="var(--text-secondary)"
                  >
                    {b.name}
                  </text>
                  <motion.path
                    d={b.path}
                    fill="none"
                    stroke={b.color}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.65, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="semantic-stroke"
                  />
                  {b.commits.map(([cx, cy], cIdx) => (
                    <motion.circle
                      key={cIdx}
                      cx={cx}
                      cy={cy}
                      r={5}
                      fill="var(--bg-code)"
                      stroke={b.color}
                      strokeWidth={2.2}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24, delay: 0.25 + i * 0.07 + cIdx * 0.05 }}
                      className="semantic-stroke"
                    />
                  ))}
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Overview</div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-body)]">{active.summary}</p>
              <div className="mt-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Best for:</strong> {active.bestFor}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--status-ok-text)] semantic-dot">Strengths</div>
              <ul className="mt-2 space-y-2 text-[12px] text-[var(--text-body)]">
                {active.pros.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--status-warn-text)] semantic-dot">Trade-offs</div>
              <ul className="mt-2 space-y-2 text-[12px] text-[var(--text-body)]">
                {active.cons.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warn-text)] semantic-dot" aria-hidden="true" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
