import { useMemo, useState } from 'react';
import { Search, Check, FileText, ArrowUpRight } from 'lucide-react';
import { GLOSSARY, NODE_MAP, getSizeVerdict, SIZE_META } from '../data';
import { RichText } from './RichText';
import type { CompanySize } from '../types/production';

interface GlossaryDocsViewProps {
  focusedTermId: string | null;
  onClearFocusedTerm: () => void;
  onOpenNodeInGraph: (nodeId: string) => void;
  checklistIds: string[];
  onToggleChecklist: (id: string) => void;
  companySize: CompanySize;
}

const JUNIOR_CHECKLIST = [
  { id: 'c1', stage: 'Day 1', text: 'Run the repo locally via Devcontainer / Docker & verify tests pass.' },
  { id: 'c2', stage: 'Day 1', text: 'Ship one tiny typo/README fix through the FULL branch -> PR -> CI -> review -> merge loop.' },
  { id: 'c3', stage: 'Week 1', text: 'Bookmark your squad Grafana/Datadog dashboard, Sentry project & runbooks.' },
  { id: 'c4', stage: 'Week 1', text: 'Keep every PR focused and small (< 250 lines) with screenshots or curl steps.' },
  { id: 'c5', stage: 'Week 1', text: 'Post blockers in public squad channels after 25 to 30 minutes stuck (include what you tried).' },
  { id: 'c6', stage: 'Month 1', text: 'Wrap your first risky UI/API change safely behind a Feature Flag.' },
  { id: 'c7', stage: 'Month 1', text: 'Review 3+ teammate PRs asking curious "why" questions (accelerates growth 3x).' },
  { id: 'c8', stage: 'Month 1', text: 'Shadow one on-call engineer & read 2 past blameless post-mortems.' },
];

const REPO_DOCS = [
  { path: 'README.md', role: 'Project overview, stack & quick start' },
  { path: 'docs/ARCHITECTURE.md', role: 'Multi-layout graph engine, URL deep links & perf budgets' },
  { path: 'docs/DESIGN_SYSTEM.md', role: 'Dual dark/light monochrome tokens & shape grammar' },
  { path: 'docs/JUNIOR_GUIDE.md', role: 'Day 1 / Week 1 / Month 1 fresher onboarding' },
  { path: 'docs/SCHEMA_GUIDE.md', role: 'Exact rules to add new nodes, edges & glossary terms' },
  { path: 'docs/GLOSSARY.md', role: 'Markdown mirror of all 49 glossary definitions' },
  { path: 'docs/CHANGELOG.md', role: 'Full Keep-a-Changelog release history' },
  { path: 'agent/README.md', role: 'AI Agent operating manual & non-negotiable rules' },
  { path: 'agent/TASKS.md', role: 'Living task board (Done / Planned / Icebox)' },
  { path: 'agent/BRAINSTORM.md', role: 'Expanded feature & fresher-learning brainstorm backlog' },
  { path: 'agent/AGENTS_MAP.md', role: 'Multi-agent role ownership & handoff protocol' },
];

export function GlossaryDocsView({
  focusedTermId,
  onClearFocusedTerm,
  onOpenNodeInGraph,
  checklistIds,
  onToggleChecklist,
  companySize,
}: GlossaryDocsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Planning', 'Git & Review', 'CI/CD', 'Infra & Data', 'SRE & Ops', 'Security', 'Growth'];
  const checkSet = useMemo(() => new Set(checklistIds), [checklistIds]);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (focusedTermId && item.id === focusedTermId) return true;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.simple.toLowerCase().includes(q) ||
        item.analogy.toLowerCase().includes(q)
      );
    });
  }, [query, category, focusedTermId]);

  return (
    <div className="geist-scroll h-full overflow-y-auto bg-[var(--bg-void)]">
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-8">
        <div className="border-b border-[var(--border-grid)] pb-5">
          <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Zero-Jargon Reference · {GLOSSARY.length} Terms
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Fresher Glossary, First 30 Days Checklist & Repo Docs
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">First 30 Days Junior Checklist</h3>
              <span className="font-mono-tabular rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10.5px] text-[var(--text-primary)]">
                {checkSet.size}/{JUNIOR_CHECKLIST.length} done
              </span>
            </div>
            <div className="mt-3 space-y-1.5">
              {JUNIOR_CHECKLIST.map((item) => {
                const done = checkSet.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => onToggleChecklist(item.id)}
                    className={`flex w-full items-start gap-3 rounded-md border px-3 py-2 text-left text-[12.5px] transition-colors ${
                      done
                        ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--text-secondary)] line-through semantic-dot'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)] hover:border-[var(--border-grid)]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        done ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]' : 'border-[var(--border-grid)]'
                      }`}
                    >
                      {done && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                    <span className="font-mono mt-0.5 shrink-0 text-[10px] uppercase text-[var(--text-muted)]">
                      {item.stage}
                    </span>
                    <span className="flex-1">{item.text}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-5">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Docs & Agent Files</h3>
            <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
              Maintained right inside this repository under <code className="font-mono text-[var(--text-primary)]">docs/</code> and <code className="font-mono text-[var(--text-primary)]">agent/</code>.
            </p>
            <ul className="mt-3 space-y-1.5">
              {REPO_DOCS.map((d) => (
                <li
                  key={d.path}
                  className="flex items-start gap-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
                >
                  <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="font-mono truncate text-[11.5px] font-medium text-[var(--text-primary)]">{d.path}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{d.role}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">Plain-English Engineering Glossary</h3>
            {focusedTermId && (
              <button
                type="button"
                onClick={onClearFocusedTerm}
                className="rounded-full bg-[var(--cta-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--cta-text)]"
              >
                Clear highlight ×
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="relative min-w-[240px] flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search terms (canary, SLO, eval harness, slopsquatting...)"
                aria-label="Search engineering glossary"
                className="h-9 w-full rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] pr-3 pl-8 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    category === cat
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border border-[var(--border-grid)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredTerms.map((term) => {
              const highlighted = focusedTermId === term.id;
              return (
                <article
                  key={term.id}
                  className={`flex flex-col rounded-lg border p-4 transition-colors ${
                    highlighted
                      ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-grid)] bg-[var(--bg-panel)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-mono text-[13.5px] font-semibold text-[var(--text-primary)]">{term.term}</h4>
                    <div className="flex items-center gap-1">
                      {companySize !== 'all' && term.relatedNodeIds[0] && NODE_MAP[term.relatedNodeIds[0]] && (
                        <span className="rounded border border-[var(--border-grid)] bg-[var(--bg-node)] px-1 py-0.5 font-mono text-[8.5px] font-semibold uppercase text-[var(--text-primary)]">
                          {SIZE_META[companySize].label.slice(0, 3)}:{' '}
                          {getSizeVerdict(NODE_MAP[term.relatedNodeIds[0]], companySize) === 'required'
                            ? 'REQ'
                            : getSizeVerdict(NODE_MAP[term.relatedNodeIds[0]], companySize) === 'recommended'
                              ? 'REC'
                              : 'OPT'}
                        </span>
                      )}
                      <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[9.5px] uppercase text-[var(--text-muted)]">
                        {term.category}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-[12px] leading-relaxed text-[var(--text-body)]">
                    <RichText text={term.simple} />
                  </p>
                  <p className="mt-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11.5px] italic text-[var(--text-secondary)]">
                    Analogy: {term.analogy}
                  </p>
                  {term.relatedNodeIds.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                      {term.relatedNodeIds.map((nid) => {
                        const n = NODE_MAP[nid];
                        if (!n) return null;
                        return (
                          <button
                            key={nid}
                            type="button"
                            onClick={() => onOpenNodeInGraph(nid)}
                            className="inline-flex items-center gap-1 rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)] hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)]"
                          >
                            {n.shortCode}
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
