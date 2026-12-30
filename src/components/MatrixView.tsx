import { useState } from 'react';
import { motion } from 'framer-motion';
import { ROLES, RACI_ROWS, RACI_TEAMS, PHASE_MAP, SIZE_META } from '../data';
import { ICON_MAP } from '../lib/icons';
import { RichText } from './RichText';
import { ArchDiffPanel } from './ArchDiffPanel';
import type { CompanySize, RaciCode } from '../types/production';

interface MatrixViewProps {
  onOpenNodeInGraph: (nodeId: string) => void;
  companySize: CompanySize;
}

const STARTUP_CORE_ROLES = new Set(['ceo', 'pm', 'designer', 'fe', 'be']);
const SCALEUP_DEDICATED_ROLES = new Set(['ceo', 'cto', 'pm', 'designer', 'em', 'staff', 'fe', 'be', 'qa', 'sre', 'support', 'oncall']);

function getRoleStatus(roleId: string, size: CompanySize): string | null {
  if (size === 'all') return null;
  if (size === 'enterprise') return 'Dedicated';
  if (size === 'scaleup') return SCALEUP_DEDICATED_ROLES.has(roleId) ? 'Dedicated' : 'Shared Hat';
  return STARTUP_CORE_ROLES.has(roleId) ? 'Active' : 'Founder / Shared';
}

const STARTUP_TEAM_MAP: Record<string, string> = {
  pm: 'Founder/PM',
  des: 'Contract/UX',
  fe: 'Full-Stack (FE)',
  be: 'Full-Stack (BE)',
  qa: 'Devs (QA)',
  plat: 'Devs/PaaS',
  sec: 'Devs (Sec)',
  em: 'Founder',
};

const RACI_MEANING: Record<RaciCode, string> = {
  R: 'Responsible (does work)',
  A: 'Accountable (final sign-off)',
  C: 'Consulted (two-way input)',
  I: 'Informed (one-way update)',
  '-': 'Not directly involved',
};

const RACI_STYLE: Record<RaciCode, string> = {
  R: 'bg-[var(--cta-bg)] text-[var(--cta-text)] font-bold border-[var(--cta-bg)]',
  A: 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold border-[var(--border-strong)]',
  C: 'bg-[var(--bg-surface)] text-[var(--text-body)] border-[var(--border-grid)]',
  I: 'bg-[var(--bg-node)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  '-': 'bg-transparent text-[var(--text-muted)] opacity-40 border-transparent',
};

const IC_LADDER = [
  { level: 'Intern', title: 'Engineering Intern', scope: 'Single well-defined task w/ daily pairing & code reviews.', autonomy: 'High guidance' },
  { level: 'L3', title: 'Junior / Fresher', scope: 'Small tickets & bug fixes; learns tests, PR flow & dashboards.', autonomy: 'Squad mentored' },
  { level: 'L4', title: 'Mid-Level Engineer', scope: 'Owns medium features end to end (spec -> code -> rollout -> metrics).', autonomy: 'Independent' },
  { level: 'L5', title: 'Senior Engineer', scope: 'Leads complex ambiguous systems, writes RFCs, mentors L3/L4.', autonomy: 'Multi-feature' },
  { level: 'L6', title: 'Staff Engineer', scope: 'Cross-team architecture, eliminates systemic bottlenecks & risks.', autonomy: 'Multi-squad' },
  { level: 'L7', title: 'Principal / Distinguished', scope: 'Company-wide multi-year technical bets & engineering standards.', autonomy: 'Org-wide' },
];

const MGMT_LADDER = [
  { level: 'M1', title: 'Engineering Manager', scope: 'Manages 5 to 9 engineers: 1:1s, hiring, health, delivery.' },
  { level: 'M2', title: 'Senior EM / Group Manager', scope: 'Coaches EMs & coordinates 2 to 3 aligned squads.' },
  { level: 'DIR', title: 'Director of Engineering', scope: 'Owns an entire domain org (Platform or Core Product).' },
  { level: 'VP', title: 'VP Engineering / CTO', scope: 'Company technical strategy, reliability bar & executive alignment.' },
];

export function MatrixView({ onOpenNodeInGraph, companySize }: MatrixViewProps) {
  const [subTab, setSubTab] = useState<'roles' | 'raci' | 'ladder' | 'diff'>('roles');
  const [deptFilter, setDeptFilter] = useState<string>('All');

  const departments = ['All', 'Leadership', 'Product & Design', 'Engineering', 'Platform & SRE', 'Quality & Security', 'Data & Support'];
  const visibleRoles = deptFilter === 'All' ? ROLES : ROLES.filter((r) => r.department === deptFilter);

  return (
    <div className="geist-scroll h-full overflow-y-auto bg-[var(--bg-void)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-grid)] pb-5">
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              People · Ownership · Collaboration
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Who Works on What & How Teams Collaborate
            </h2>
            {companySize !== 'all' && (
              <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
                Adapted for <strong className="text-[var(--text-primary)]">{SIZE_META[companySize].label}</strong> ({SIZE_META[companySize].team}): {SIZE_META[companySize].note}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-0.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-panel)] p-0.5">
            {(
              [
                ['roles', '18 Roles'],
                ['raci', 'RACI Matrix'],
                ['ladder', 'Career Ladder'],
                ['diff', 'Arch Diff'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={subTab === id}
                onClick={() => setSubTab(id)}
                className={`relative rounded-[5px] px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  subTab === id ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {subTab === id && (
                  <motion.span
                    layoutId="matrix-subtab"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-[5px] bg-[var(--cta-bg)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {subTab === 'roles' && (
          <div className="mt-5">
            <div className="mb-5 flex flex-wrap gap-1.5">
              {departments.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={deptFilter === d}
                  onClick={() => setDeptFilter(d)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors ${
                    deptFilter === d
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border border-[var(--border-grid)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleRoles.map((role, idx) => {
                const Icon = ICON_MAP[role.icon];
                return (
                  <motion.article
                    key={role.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.025, 0.25) }}
                    className="cv-auto flex flex-col rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)]">
                        <span
                          className="semantic-dot absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-panel)]"
                          style={{ backgroundColor: role.accent }}
                          aria-hidden="true"
                        />
                        <Icon className="h-4.5 w-4.5 text-[var(--text-primary)]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[var(--text-muted)]">
                            {role.department}
                          </span>
                          {companySize !== 'all' && (
                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase ${
                                getRoleStatus(role.id, companySize) === 'Dedicated' || getRoleStatus(role.id, companySize) === 'Active'
                                  ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                                  : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                              }`}
                            >
                              {getRoleStatus(role.id, companySize)}
                            </span>
                          )}
                        </div>
                        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">{role.title}</h3>
                      </div>
                    </div>

                    <p className="mt-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                      {role.summary}
                    </p>

                    <ul className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11.5px] text-[var(--text-body)]">
                      {role.dailyTasks.map((t, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--text-muted)]" aria-hidden="true" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-[11px] leading-relaxed">
                      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[var(--status-ok-text)] semantic-dot">
                        Junior Tip:{' '}
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        <RichText text={role.juniorFocus} />
                      </span>
                    </div>

                    <div className="mt-auto flex flex-wrap gap-1 pt-3">
                      {role.keyTools.map((tool) => (
                        <span
                          key={tool}
                          className="font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-node)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        )}

        {subTab === 'raci' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-md border border-[var(--border-grid)] bg-[var(--bg-panel)] px-4 py-2.5 text-[11.5px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5"><span className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[10px] ${RACI_STYLE.R}`}>R</span> Responsible (does work)</span>
              <span className="inline-flex items-center gap-1.5"><span className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[10px] ${RACI_STYLE.A}`}>A</span> Accountable (owns final sign-off)</span>
              <span className="inline-flex items-center gap-1.5"><span className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[10px] ${RACI_STYLE.C}`}>C</span> Consulted (two-way input)</span>
              <span className="inline-flex items-center gap-1.5"><span className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[10px] ${RACI_STYLE.I}`}>I</span> Informed (one-way update)</span>
              <span className="inline-flex items-center gap-1.5"><span className={`inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--border-subtle)] text-[10px] ${RACI_STYLE['-']}`}>-</span> Not involved</span>
            </div>

            <div className="geist-scroll overflow-x-auto rounded-lg border border-[var(--border-grid)]">
              <table className="w-full min-w-[820px] border-collapse text-left text-[12px]">
                <caption className="visually-hidden">Cross-team RACI responsibility matrix across 15 production activities</caption>
                <thead className="bg-[var(--bg-column-head)]">
                  <tr>
                    <th scope="col" className="sticky left-0 z-10 border-b border-r border-[var(--border-grid)] bg-[var(--bg-column-head)] px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Activity (click to inspect)
                    </th>
                    {RACI_TEAMS.map((t) => (
                      <th key={t.id} scope="col" className="border-b border-[var(--border-grid)] px-2 py-2.5 text-center font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                        {companySize === 'startup' ? STARTUP_TEAM_MAP[t.id] ?? t.label : t.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RACI_ROWS.map((row) => {
                    const phase = PHASE_MAP[row.phaseId];
                    return (
                      <tr key={row.activity} className="border-b border-[var(--border-subtle)] bg-[var(--bg-node)] hover:bg-[var(--bg-elevated)]">
                        <th scope="row" className="sticky left-0 z-10 border-r border-[var(--border-subtle)] bg-[var(--bg-node)] px-3.5 py-2.5 font-normal">
                          <button type="button" onClick={() => onOpenNodeInGraph(row.nodeId)} className="group flex flex-col text-left">
                            <span className="flex items-center gap-2 font-medium text-[var(--text-primary)] group-hover:underline">
                              <span className="semantic-dot h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: phase.accent }} aria-hidden="true" />
                              {row.activity}
                            </span>
                            <span className="mt-0.5 pl-4 text-[11px] text-[var(--text-muted)]">{row.note}</span>
                          </button>
                        </th>
                        {RACI_TEAMS.map((team) => {
                          const code = row.scores[team.id] ?? '-';
                          return (
                            <td key={team.id} className="px-2 py-2.5 text-center">
                              <span
                                title={`${team.label}: ${RACI_MEANING[code]}`}
                                className={`font-mono-tabular inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] ${RACI_STYLE[code]}`}
                              >
                                <span aria-hidden="true">{code}</span>
                                <span className="visually-hidden">{team.label}: {RACI_MEANING[code]}</span>
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {subTab === 'diff' && <ArchDiffPanel onOpenNodeInGraph={onOpenNodeInGraph} />}

        {subTab === 'ladder' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Individual Contributor (IC) Track</div>
              <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">Hands-On Technical Growth</h3>
              <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
                You do NOT have to become a manager to earn senior leadership impact and pay.
              </p>
              <ol className="mt-4 space-y-2.5">
                {IC_LADDER.map((step) => {
                  const activeAtSize =
                    companySize === 'all' ||
                    companySize === 'enterprise' ||
                    (companySize === 'scaleup' && step.level !== 'L7') ||
                    (companySize === 'startup' && ['Intern', 'L3', 'L4', 'L5'].includes(step.level));
                  return (
                    <li
                      key={step.level}
                      className={`flex items-start gap-3 rounded-md border p-3 ${
                        activeAtSize
                          ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                          : 'border-dashed border-[var(--border-grid)] bg-[var(--bg-node)]'
                      }`}
                    >
                      <span className="font-mono-tabular flex h-9 w-12 shrink-0 items-center justify-center rounded border border-[var(--border-grid)] bg-[var(--bg-node)] text-[11px] font-semibold text-[var(--text-primary)]">
                        {step.level}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[13px] font-semibold ${activeAtSize ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>{step.title}</span>
                          <span className="font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                            {!activeAtSize ? 'Later stage' : step.autonomy}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">{step.scope}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Engineering Management Track</div>
              <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">People & Org Leadership</h3>
              <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
                Branches laterally around Senior (L5): focuses on hiring, coaching, health & cross-team delivery.
              </p>
              <ol className="mt-4 space-y-2.5">
                {MGMT_LADDER.map((step) => (
                  <li key={step.level} className="flex items-start gap-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                    <span className="font-mono-tabular flex h-9 w-12 shrink-0 items-center justify-center rounded border border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[11px] font-bold text-[var(--cta-text)]">
                      {step.level}
                    </span>
                    <div>
                      <div className="text-[13px] font-semibold text-[var(--text-primary)]">{step.title}</div>
                      <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">{step.scope}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
