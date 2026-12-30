import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Sparkles,
  Contrast,
  Maximize2,
  Compass,
  Users,
  Terminal,
  BookOpen,
  Network,
  Sun,
  Columns3,
  Rows3,
  Orbit,
} from 'lucide-react';
import { ALL_NODES, GLOSSARY, PHASE_MAP, ROLES } from '../data';
import type { CompanySize, ThemeMode, TreeStyle, ViewId } from '../types/production';

interface CommandItem {
  id: string;
  group: 'Actions' | 'Views' | 'Nodes' | 'Roles' | 'Glossary';
  title: string;
  subtitle: string;
  badge?: string;
  accent?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectNode: (nodeId: string) => void;
  onSelectView: (v: ViewId) => void;
  onJumpToGlossary: (termId: string) => void;
  onToggleFresher: () => void;
  onToggleFocus: () => void;
  onToggleMono: () => void;
  onToggleTheme: () => void;
  onSetTreeStyle: (s: TreeStyle) => void;
  onSetCompanySize: (s: CompanySize) => void;
  onFitAll: () => void;
  fresherOnly: boolean;
  focusMode: boolean;
  monoMode: boolean;
  theme: ThemeMode;
}

export function CommandPalette({
  open,
  onClose,
  onSelectNode,
  onSelectView,
  onJumpToGlossary,
  onToggleFresher,
  onToggleFocus,
  onToggleMono,
  onToggleTheme,
  onSetTreeStyle,
  onSetCompanySize,
  onFitAll,
  fresherOnly,
  focusMode,
  monoMode,
  theme,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'All' | 'Nodes' | 'Roles' | 'Glossary' | 'Actions'>('All');
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setScope('All');
      setActiveIdx(0);
      dialog.showModal();
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const allItems = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      { id: 'act-theme', group: 'Actions', title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`, subtitle: 'Geist inverted light and pitch dark modes', badge: 'T', run: onToggleTheme },
      { id: 'act-fresher', group: 'Actions', title: `Toggle Fresher Essentials (${fresherOnly ? 'ON' : 'OFF'})`, subtitle: 'Focus core Day 1 backbone or reveal all 126 nodes', badge: 'M', run: onToggleFresher },
      { id: 'act-focus', group: 'Actions', title: `Toggle Focus Mode (${focusMode ? 'ON' : 'OFF'})`, subtitle: 'Dim unrelated edges and spotlight active lineage', badge: 'F', run: onToggleFocus },
      { id: 'act-mono', group: 'Actions', title: `Toggle Pure Monochrome (${monoMode ? 'ON' : 'OFF'})`, subtitle: 'Zero accent color mode', run: onToggleMono },
      { id: 'act-horiz', group: 'Actions', title: 'Tree Style: Horizontal Pipeline', subtitle: 'Left to right A to Z swimlane columns', run: () => { onSelectView('graph'); onSetTreeStyle('horizontal'); } },
      { id: 'act-vert', group: 'Actions', title: 'Tree Style: Vertical Cascade', subtitle: 'Top to bottom flowchart rows', run: () => { onSelectView('graph'); onSetTreeStyle('vertical'); } },
      { id: 'act-rad', group: 'Actions', title: 'Tree Style: Radial Mind Map', subtitle: 'Orbital constellation around ShipTree Core', run: () => { onSelectView('graph'); onSetTreeStyle('radial'); } },
      { id: 'act-pyr', group: 'Actions', title: 'Tree Style: Org Pyramid', subtitle: 'Executive apex down to delivery engine tiers', run: () => { onSelectView('graph'); onSetTreeStyle('pyramid'); } },
      { id: 'act-sz-startup', group: 'Actions', title: 'Company Lens: Startup (3 to 15 devs)', subtitle: 'Badge lean must-haves vs optional overhead', run: () => onSetCompanySize('startup') },
      { id: 'act-sz-scale', group: 'Actions', title: 'Company Lens: Scale-up (20 to 200 devs)', subtitle: 'Balanced staging, SLOs, IaC & CODEOWNERS', run: () => onSetCompanySize('scaleup') },
      { id: 'act-sz-ent', group: 'Actions', title: 'Company Lens: Enterprise (500+ devs)', subtitle: 'Full governance, SLSA, DR drills & compliance', run: () => onSetCompanySize('enterprise') },
      { id: 'act-fit', group: 'Actions', title: 'Fit entire tree on screen', subtitle: 'Reset pan/zoom camera across all 12 phases', badge: 'R', run: onFitAll },
    ];

    const views: CommandItem[] = [
      { id: 'v-graph', group: 'Views', title: 'A to Z Production Tree', subtitle: 'Pipeline, Cascade, and Radial interactive canvas', badge: '1', run: () => onSelectView('graph') },
      { id: 'v-walk', group: 'Views', title: 'Guided Feature Walkthrough', subtitle: '16 steps from idea to canary and post-mortem', badge: '2', run: () => onSelectView('walkthrough') },
      { id: 'v-evo', group: 'Views', title: '1 Person to Tech Giant Journey', subtitle: '7 step-by-step company scaling stages', badge: '3', run: () => onSelectView('evolution') },
      { id: 'v-matrix', group: 'Views', title: 'Teams, Ladder & RACI Matrix', subtitle: 'Adapts live to selected Company Size Lens', badge: '4', run: () => onSelectView('matrix') },
      { id: 'v-sim', group: 'Views', title: 'Labs: CI/CD, PR Trainer, YAML & Git Flows', subtitle: 'Hands-on trainers and simulators', badge: '5', run: () => onSelectView('simulator') },
      { id: 'v-glos', group: 'Views', title: 'Glossary & Junior Survival Docs', subtitle: '49 plain-English terms + Week 1 checklist', badge: '6', run: () => onSelectView('glossary') },
    ];

    const nodes: CommandItem[] = ALL_NODES.map((n) => ({
      id: `n-${n.id}`,
      group: 'Nodes',
      title: n.title,
      subtitle: `${PHASE_MAP[n.phaseId].index} ${PHASE_MAP[n.phaseId].shortTitle} · ${n.tagline}`,
      badge: n.shortCode,
      accent: PHASE_MAP[n.phaseId].accent,
      run: () => onSelectNode(n.id),
    }));

    const roles: CommandItem[] = ROLES.map((r) => ({
      id: `r-${r.id}`,
      group: 'Roles',
      title: r.title,
      subtitle: `${r.department} · ${r.summary}`,
      badge: 'ROLE',
      accent: r.accent,
      run: () => onSelectView('matrix'),
    }));

    const terms: CommandItem[] = GLOSSARY.map((g) => ({
      id: `g-${g.id}`,
      group: 'Glossary',
      title: g.term,
      subtitle: g.simple,
      badge: g.category,
      run: () => onJumpToGlossary(g.id),
    }));

    return [...actions, ...views, ...nodes, ...roles, ...terms];
  }, [
    fresherOnly,
    focusMode,
    monoMode,
    theme,
    onToggleFresher,
    onToggleFocus,
    onToggleMono,
    onToggleTheme,
    onSetTreeStyle,
    onSetCompanySize,
    onFitAll,
    onSelectView,
    onSelectNode,
    onJumpToGlossary,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems
      .filter((item) => {
        if (scope === 'Actions') return item.group === 'Actions' || item.group === 'Views';
        if (scope !== 'All' && item.group !== scope) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.badge?.toLowerCase().includes(q) ?? false)
        );
      })
      .slice(0, 44);
  }, [allItems, query, scope]);

  const execute = (item: CommandItem | undefined) => {
    if (!item) return;
    item.run();
    dialogRef.current?.close();
  };

  useEffect(() => {
    if (!open) return;
    itemRefs.current[activeIdx]?.scrollIntoView({ block: 'nearest' });
  }, [activeIdx, open]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      aria-labelledby="cmd-palette-title"
      className="geist-dialog w-[min(640px,94vw)] overflow-hidden"
    >
      <div className="flex max-h-[82vh] flex-col">
        <h1 id="cmd-palette-title" className="visually-hidden">
          ShipTree Command Palette
        </h1>

        <div className="flex items-center gap-2.5 border-b border-[var(--border-grid)] bg-[var(--bg-topbar)] px-3.5 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                execute(filtered[activeIdx]);
              }
            }}
            placeholder="Jump to any node, AI phase, lab, role, or tree style..."
            aria-label="Search commands and production tree"
            className="flex-1 bg-transparent text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <form method="dialog">
            <button type="submit" className="kbd-cap hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]">
              ESC
            </button>
          </form>
        </div>

        <div className="flex items-center gap-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3.5 py-2">
          {(['All', 'Nodes', 'Roles', 'Glossary', 'Actions'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setScope(s);
                setActiveIdx(0);
              }}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                scope === s
                  ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                  : 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="geist-scroll flex-1 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[12px] text-[var(--text-muted)]">
              No matches for "{query}". Try "agent", "radial", "canary", or "yaml".
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIdx;
              const Icon =
                item.group === 'Actions'
                  ? item.id === 'act-mono'
                    ? Contrast
                    : item.id === 'act-theme'
                      ? Sun
                      : item.id === 'act-horiz'
                        ? Columns3
                        : item.id === 'act-vert'
                          ? Rows3
                          : item.id === 'act-rad'
                            ? Orbit
                            : item.id === 'act-fit'
                              ? Maximize2
                              : Sparkles
                  : item.group === 'Views'
                    ? item.id === 'v-walk'
                      ? Compass
                      : item.id === 'v-matrix'
                        ? Users
                        : item.id === 'v-sim'
                          ? Terminal
                          : item.id === 'v-glos'
                            ? BookOpen
                            : Network
                    : null;

              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => execute(item)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                    active ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-body)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  {Icon ? (
                    <Icon className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                  ) : (
                    <span
                      className="semantic-dot h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.accent ?? '#a1a1aa' }}
                      aria-hidden="true"
                    />
                  )}

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-[var(--text-primary)]">
                      {item.title}
                    </span>
                    <span className="block truncate text-[11px] text-[var(--text-muted)]">
                      {item.subtitle}
                    </span>
                  </span>

                  <span className="font-mono-tabular shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
                    {active ? 'ENT' : item.badge ?? item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-grid)] bg-[var(--bg-rail)] px-3.5 py-2 text-[10px] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1"><span className="kbd-cap">↑↓</span> Move</span>
            <span className="inline-flex items-center gap-1"><span className="kbd-cap">J/K</span> Tree</span>
            <span className="inline-flex items-center gap-1"><span className="kbd-cap">H/L</span> Phase</span>
            <span className="inline-flex items-center gap-1"><span className="kbd-cap">ENT</span> Open</span>
            <span className="inline-flex items-center gap-1"><span className="kbd-cap">ESC</span> Close</span>
          </div>
          <span className="font-mono-tabular">{filtered.length} shown</span>
        </div>
      </div>
    </dialog>
  );
}
