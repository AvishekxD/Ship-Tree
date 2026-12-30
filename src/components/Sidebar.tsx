import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Activity,
  Maximize2,
  RotateCcw,
  Check,
  X,
  Share2,
  Sun,
  Moon,
  Bookmark,
  TrendingUp,
  ArrowUpRight,
  Minimize2,
  Download,
  Upload,
} from 'lucide-react';
import { PHASES, NODES_BY_PHASE, SIZE_META, ROLE_TRACKS, ROLE_TRACK_MAP, CASE_STUDIES, CASE_STUDY_MAP, I18N, LANG_OPTIONS } from '../data';
import type { CaseStudyId, CompanySize, FontPreset, LangMode, PhaseId, ProductionNode, RoleTrackId, ThemeMode, ViewId } from '../types/production';

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onJumpToPhase: (phaseId: PhaseId) => void;
  onOpenCommand: () => void;
  learnedSet: Set<string>;
  bookmarkedSet: Set<string>;
  totalNodes: number;
  fresherOnly: boolean;
  onToggleFresher: () => void;
  showFlowDots: boolean;
  onToggleFlowDots: () => void;
  focusMode: boolean;
  onToggleFocus: () => void;
  monoMode: boolean;
  onToggleMono: () => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  theme: ThemeMode;
  onSetTheme: (t: ThemeMode) => void;
  companySize: CompanySize;
  onSetCompanySize: (s: CompanySize) => void;
  roleTrack: RoleTrackId;
  onSetRoleTrack: (r: RoleTrackId) => void;
  caseStudy: CaseStudyId;
  onSetCaseStudy: (c: CaseStudyId) => void;
  fontPreset: FontPreset;
  onSetFontPreset: (f: FontPreset) => void;
  langMode: LangMode;
  onSetLangMode: (l: LangMode) => void;
  onExportPack: () => void;
  onImportPack: (file: File) => void;
  showBlastBadges: boolean;
  onToggleBlastBadges: () => void;
  onExpandAllPhases: () => void;
  onCollapseAllPhases: () => void;
  onResetCamera: () => void;
  onCopyShareLink: () => Promise<boolean>;
  onOpenView: (v: ViewId) => void;
  activeView: ViewId;
}

const SHAPE_GLYPH: Record<ProductionNode['shape'], string> = {
  circle: '○',
  box: '□',
  pill: '▭',
  diamond: '◇',
};

type TreeFilter = 'all' | 'core' | 'saved' | 'todo';

export function Sidebar({
  open,
  onCloseMobile,
  selectedNodeId,
  onSelectNode,
  onJumpToPhase,
  onOpenCommand,
  learnedSet,
  bookmarkedSet,
  totalNodes,
  fresherOnly,
  onToggleFresher,
  showFlowDots,
  onToggleFlowDots,
  focusMode,
  onToggleFocus,
  monoMode,
  onToggleMono,
  highContrast,
  onToggleHighContrast,
  theme,
  onSetTheme,
  companySize,
  onSetCompanySize,
  roleTrack,
  onSetRoleTrack,
  caseStudy,
  onSetCaseStudy,
  fontPreset,
  onSetFontPreset,
  langMode,
  onSetLangMode,
  onExportPack,
  onImportPack,
  showBlastBadges,
  onToggleBlastBadges,
  onExpandAllPhases,
  onCollapseAllPhases,
  onResetCamera,
  onCopyShareLink,
  onOpenView,
  activeView,
}: SidebarProps) {
  const [filter, setFilter] = useState('');
  const [treeFilter, setTreeFilter] = useState<TreeFilter>('all');
  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const t = I18N[langMode];

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);
  const [expandedPhases, setExpandedPhases] = useState<Set<PhaseId>>(
    () => new Set(['strategy', 'git', 'review', 'cicd', 'ai'])
  );

  const toggleTreePhase = (id: PhaseId) => {
    setExpandedPhases((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const normalizedFilter = filter.trim().toLowerCase();

  const filteredPhases = useMemo(() => {
    return PHASES.map((phase) => {
      const list = (NODES_BY_PHASE[phase.id] ?? []).filter((node) => {
        if (fresherOnly && !node.fresherEssential) return false;
        if (treeFilter === 'core' && !node.fresherEssential) return false;
        if (treeFilter === 'saved' && !bookmarkedSet.has(node.id)) return false;
        if (treeFilter === 'todo' && learnedSet.has(node.id)) return false;
        if (!normalizedFilter) return true;
        return (
          node.title.toLowerCase().includes(normalizedFilter) ||
          node.shortCode.toLowerCase().includes(normalizedFilter) ||
          node.tagline.toLowerCase().includes(normalizedFilter) ||
          node.tools.some((t) => t.toLowerCase().includes(normalizedFilter))
        );
      });
      return { phase, nodes: list };
    }).filter((item) => (!normalizedFilter && treeFilter === 'all') || item.nodes.length > 0);
  }, [normalizedFilter, fresherOnly, treeFilter, bookmarkedSet, learnedSet]);

  const progressPct = totalNodes > 0 ? Math.min(100, Math.round((learnedSet.size / totalNodes) * 100)) : 0;

  const handleShare = async () => {
    const ok = await onCopyShareLink();
    if (!ok) return;
    setCopiedLink(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 1600);
  };

  return (
    <AnimatePresence initial={false}>
      {open && (
        <>
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          />
          <motion.aside
            key="command-sidebar"
          aria-label="Command Tree Sidebar"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 288, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 38 }}
          className="fixed inset-y-0 left-12 z-40 flex h-full shrink-0 flex-col overflow-hidden border-r border-[var(--border-grid)] bg-[var(--bg-panel)] lg:static lg:left-auto"
        >
          <div className="flex h-full w-[288px] flex-col">
            {/* Header + Search + Tree Filter Pills */}
            <div className="space-y-2.5 border-b border-[var(--border-subtle)] p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-semibold tracking-tight text-[var(--text-primary)]">
                    {t.sidebarTitle}
                  </span>
                  <span className="font-mono-tabular rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9.5px] text-[var(--text-secondary)]">
                    v1.0.1
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Copy shareable deep link"
                    title="Copy deep link"
                    className="flex h-6 items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 font-mono text-[9.5px] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                  >
                    {copiedLink ? <Check className="h-3 w-3" aria-hidden="true" /> : <Share2 className="h-3 w-3" aria-hidden="true" />}
                    {copiedLink ? 'Copied' : 'Link'}
                  </button>
                  <button
                    type="button"
                    onClick={onCloseMobile}
                    aria-label="Close sidebar"
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] lg:hidden"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder={t.filterPlaceholder}
                  aria-label="Filter production tree nodes"
                  className="h-8 w-full rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] pr-9 pl-8 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onOpenCommand}
                  aria-label="Open Dev Palette (Ctrl+K)"
                  className="kbd-cap absolute top-1/2 right-1.5 -translate-y-1/2 hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                >
                  ^K
                </button>
              </div>

              {/* Filter Pill Strip with Framer Motion layoutId */}
              <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                {(
                  [
                    ['all', 'All'],
                    ['core', 'Core'],
                    ['saved', `Saved ${bookmarkedSet.size}`],
                    ['todo', 'Todo'],
                  ] as const
                ).map(([id, label]) => {
                  const active = treeFilter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTreeFilter(id)}
                      className={`relative flex-1 whitespace-nowrap rounded-[4px] py-1 text-[10.5px] font-medium transition-colors ${
                        active ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-filter-pill"
                          transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                          className="absolute inset-0 rounded-[4px] bg-[var(--cta-bg)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="geist-scroll flex-1 overflow-y-auto px-3 py-3 space-y-3">
              {/* Company Size Lens */}
              <section aria-label="Company size lens">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {t.sizeLens}
                  </span>
                  {companySize !== 'all' && (
                    <span className="font-mono text-[9.5px] text-[var(--text-secondary)]">
                      {SIZE_META[companySize].team}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                  {(
                    [
                      ['all', 'All'],
                      ['startup', 'Startup'],
                      ['scaleup', 'Scale'],
                      ['enterprise', 'Ent.'],
                    ] as const
                  ).map(([id, label]) => {
                    const active = companySize === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSetCompanySize(id)}
                        className={`relative rounded-[4px] py-1 text-[10px] font-medium transition-colors ${
                          active ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="size-lens-pill"
                            transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                            className="absolute inset-0 rounded-[4px] bg-[var(--cta-bg)]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{label}</span>
                      </button>
                    );
                  })}
                </div>
                {companySize !== 'all' && (
                  <p className="mt-1.5 text-[10.5px] leading-snug text-[var(--text-secondary)]">
                    {SIZE_META[companySize].note}
                  </p>
                )}
              </section>

              {/* Day in My Life Role Track Filter */}
              <section aria-label="Role day in my life tracks">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {t.roleTrack}
                  </span>
                  {roleTrack !== 'all' && (
                    <span className="font-mono text-[9.5px] text-[var(--text-secondary)]">
                      {ROLE_TRACK_MAP[roleTrack].nodeIds.size} nodes
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {ROLE_TRACKS.map((track) => {
                    const active = roleTrack === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => onSetRoleTrack(track.id)}
                        aria-pressed={active}
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                          active
                            ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {track.shortLabel}
                      </button>
                    );
                  })}
                </div>
                {roleTrack !== 'all' && (
                  <p className="mt-1.5 text-[10.5px] leading-snug text-[var(--text-secondary)]">
                    {ROLE_TRACK_MAP[roleTrack].summary}
                  </p>
                )}
              </section>

              {/* Real Company Case Study Presets */}
              <section aria-label="Real company case study presets">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {t.caseStudy}
                  </span>
                  {caseStudy !== 'none' && (
                    <span className="font-mono text-[9.5px] text-[var(--text-secondary)]">
                      {CASE_STUDY_MAP[caseStudy].scale}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {CASE_STUDIES.map((cs) => {
                    const active = caseStudy === cs.id;
                    return (
                      <button
                        key={cs.id}
                        type="button"
                        onClick={() => onSetCaseStudy(cs.id)}
                        aria-pressed={active}
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                          active
                            ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {cs.shortLabel}
                      </button>
                    );
                  })}
                </div>
                {caseStudy !== 'none' && (
                  <div className="mt-1.5 space-y-0.5 text-[10px] leading-snug text-[var(--text-secondary)]">
                    <p className="font-mono text-[9.5px] text-[var(--text-primary)]">{CASE_STUDY_MAP[caseStudy].stack}</p>
                    <p>{CASE_STUDY_MAP[caseStudy].summary}</p>
                  </div>
                )}
              </section>

              {/* Team Blueprint JSON Pack Export / Import */}
              <section aria-label="Team blueprint pack">
                <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  {t.teamPack}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onExportPack}
                    className="flex items-center justify-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 text-[10.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" />
                    <span>{t.exportPack}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 text-[10.5px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                  >
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    <span>{t.importPack}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    aria-label="Import onboarding JSON pack"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onImportPack(f);
                      e.target.value = '';
                    }}
                  />
                </div>
              </section>

              {/* Quick Actions 2x2 Grid */}
              <section aria-label="Quick actions">
                <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  {t.quickActions}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleFresher}
                    aria-pressed={fresherOnly}
                    className={`flex flex-col items-start gap-1 rounded-md border p-2 text-left transition-colors ${
                      fresherOnly
                        ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="text-[11px] font-medium">{t.fresherMode}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleFlowDots}
                    aria-pressed={showFlowDots}
                    className={`flex flex-col items-start gap-1 rounded-md border p-2 text-left transition-colors ${
                      showFlowDots
                        ? 'border-[var(--border-grid)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="text-[11px] font-medium">
                      Flow: {showFlowDots ? 'On' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onExpandAllPhases}
                    className="flex flex-col items-start gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-left text-[var(--text-secondary)] transition-colors hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="text-[11px] font-medium">Expand All</span>
                  </button>

                  <button
                    type="button"
                    onClick={onResetCamera}
                    className="flex flex-col items-start gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-left text-[var(--text-secondary)] transition-colors hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="text-[11px] font-medium">Fit Tree</span>
                  </button>
                </div>
              </section>

              {/* Inverted Focus Mode Card */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={onToggleFocus}
                aria-pressed={focusMode}
                className="w-full rounded-lg border border-[var(--cta-bg)] bg-[var(--cta-bg)] p-3 text-left text-[var(--cta-text)] transition-opacity hover:opacity-92"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="text-[12px] font-semibold">
                      {focusMode ? `${t.focusMode} Active` : t.focusMode}
                    </span>
                  </div>
                  <span className="rounded border border-[var(--cta-border)] px-1 py-0.5 font-mono text-[10px] font-medium">
                    F
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug opacity-80">
                  {focusMode
                    ? 'Dimming unrelated edges. Click any node to trace upstream and downstream.'
                    : 'Spotlights active node lineage and quiets surrounding clutter while learning.'}
                </p>
              </motion.button>

              {/* Featured Growth Journey Card (1 Person to Tech Giant) */}
              <button
                type="button"
                onClick={() => onOpenView('evolution')}
                className={`group w-full rounded-lg border p-2.5 text-left transition-colors ${
                  activeView === 'evolution'
                    ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-grid)] bg-[var(--bg-node)] hover:border-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-[11.5px] font-semibold text-[var(--text-primary)]">
                      1 Person to Tech Giant
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" aria-hidden="true" />
                </div>
                <p className="mt-1 pl-8 text-[10.5px] leading-snug text-[var(--text-secondary)]">
                  7 scaling stages from solo MVP to 2,000+ AI-native enterprise.
                </p>
              </button>

              {/* Collapsible A to Z Tree */}
              <section aria-label="A to Z production phases">
                <div className="mb-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Phases ({filteredPhases.length}) · {totalNodes}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={onExpandAllPhases}
                        aria-label="Expand all canvas phases"
                        title="Expand all (E)"
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[var(--text-muted)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                      >
                        <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={onCollapseAllPhases}
                        aria-label="Collapse all canvas phases"
                        title="Collapse all (C)"
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[var(--text-muted)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                      >
                        <Minimize2 className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 font-mono text-[9.5px] text-[var(--text-muted)]">
                    <span>○ role</span>
                    <span>□ sys</span>
                    <span>▭ env</span>
                    <span>◇ gate</span>
                  </div>
                </div>

                {filteredPhases.length === 0 ? (
                  <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-4 text-center text-[11px] text-[var(--text-muted)]">
                    No matching nodes for this filter.
                  </div>
                ) : (
                  <ul aria-label="Production tree phases" className="space-y-0.5">
                    {filteredPhases.map(({ phase, nodes }) => {
                      const isExpanded = Boolean(normalizedFilter) || treeFilter !== 'all' || expandedPhases.has(phase.id);
                      const phaseLearned = nodes.filter((n) => learnedSet.has(n.id)).length;
                      const pct = nodes.length > 0 ? Math.round((phaseLearned / nodes.length) * 100) : 0;

                      return (
                        <li key={phase.id}>
                          <div className="group rounded-md transition-colors hover:bg-[var(--bg-elevated)]">
                            <div className="flex items-center">
                              <button
                                type="button"
                                onClick={() => toggleTreePhase(phase.id)}
                                aria-expanded={isExpanded}
                                aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${phase.title}`}
                                className="flex h-7 w-6 shrink-0 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => onJumpToPhase(phase.id)}
                                className="flex min-w-0 flex-1 items-center gap-2 py-1 pr-2 text-left"
                              >
                                <span
                                  className="semantic-dot h-2 w-2 shrink-0 rounded-[2px]"
                                  style={{ backgroundColor: phase.accent }}
                                  aria-hidden="true"
                                />
                                <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                                  {phase.index}
                                </span>
                                <span className="truncate text-[12px] font-medium text-[var(--text-body)] group-hover:text-[var(--text-primary)]">
                                  {t.phaseShort[phase.id]}
                                </span>
                                <span className="font-mono-tabular ml-auto rounded-full bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9.5px] text-[var(--text-muted)]">
                                  {phaseLearned > 0 ? `${phaseLearned}/${nodes.length}` : nodes.length}
                                </span>
                              </button>
                            </div>
                            {phaseLearned > 0 && (
                              <div className="mx-2 mb-1 h-[2px] overflow-hidden rounded-full bg-[var(--border-subtle)]">
                                <div
                                  className="h-full semantic-dot"
                                  style={{ width: `${pct}%`, backgroundColor: phase.accent }}
                                />
                              </div>
                            )}
                          </div>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.ul
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                className="mt-0.5 ml-3 overflow-hidden border-l border-[var(--border-subtle)] pl-2 space-y-0.5"
                              >
                                {nodes.map((node) => {
                                  const selected = selectedNodeId === node.id;
                                  const learned = learnedSet.has(node.id);
                                  const saved = bookmarkedSet.has(node.id);
                                  return (
                                    <li key={node.id}>
                                      <button
                                        type="button"
                                        aria-current={selected ? 'true' : undefined}
                                        onClick={() => onSelectNode(node.id)}
                                        className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-[11px] transition-colors ${
                                          selected
                                            ? 'bg-[var(--cta-bg)] font-medium text-[var(--cta-text)]'
                                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                                        }`}
                                      >
                                        <span
                                          className={`font-mono text-[10px] ${
                                            selected ? 'opacity-70' : 'text-[var(--text-muted)]'
                                          }`}
                                          aria-hidden="true"
                                        >
                                          {SHAPE_GLYPH[node.shape]}
                                        </span>
                                        <span className="truncate">{node.title}</span>
                                        <span className="ml-auto flex shrink-0 items-center gap-1">
                                          {saved && (
                                            <Bookmark className="h-2.5 w-2.5 fill-current opacity-70" aria-label="Saved" />
                                          )}
                                          {learned && (
                                            <Check
                                              className={`h-3 w-3 shrink-0 ${
                                                selected ? 'text-[var(--cta-text)]' : 'text-[var(--status-ok-text)] semantic-dot'
                                              }`}
                                              aria-label="Learned"
                                            />
                                          )}
                                        </span>
                                      </button>
                                    </li>
                                  );
                                })}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>

            {/* Footer: Progress + Theme Segmented Switch + Monochrome & Contrast + Keycaps */}
            <div className="space-y-2.5 border-t border-[var(--border-grid)] bg-[var(--bg-rail)] p-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-[10px]">
                  <span className="text-[var(--text-secondary)]">{t.masteryProgress}</span>
                  <span className="font-mono-tabular text-[var(--text-primary)]">{progressPct}% ({learnedSet.size}/{totalNodes})</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                    className="h-full bg-[var(--cta-bg)]"
                  />
                </div>
              </div>

              {/* Light / Dark Segmented Toggle (Geist Core Studio style) */}
              <div className="grid grid-cols-2 gap-0.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] p-0.5">
                {(
                  [
                    ['light', 'Light', Sun],
                    ['dark', 'Dark', Moon],
                  ] as const
                ).map(([id, label, Icon]) => {
                  const active = theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSetTheme(id)}
                      className={`relative flex items-center justify-center gap-1.5 rounded-[4px] py-1 text-[11px] font-medium transition-colors ${
                        active ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-theme-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute inset-0 rounded-[4px] bg-[var(--cta-bg)]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className="relative z-10 h-3 w-3" aria-hidden="true" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Font Legibility & Simple English Toggle */}
              <div className="grid grid-cols-[96px_1fr] items-center gap-1.5">
                <div
                  role="group"
                  aria-label="Font legibility preset"
                  className="grid h-7 grid-cols-3 gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
                >
                  {(
                    [
                      ['geist', 'Aa'],
                      ['mono', 'M_'],
                      ['readable', 'Ez'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSetFontPreset(id)}
                      aria-pressed={fontPreset === id}
                      title={`Font preset: ${id}`}
                      className={`rounded-[3px] font-mono text-[9.5px] font-semibold transition-colors ${
                        fontPreset === id
                          ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label="Reading mode"
                  className="grid h-7 grid-cols-2 gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
                >
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetLangMode(opt.id)}
                      aria-pressed={langMode === opt.id}
                      title={opt.label}
                      className={`rounded-[3px] font-mono text-[10px] font-semibold transition-colors ${
                        langMode === opt.id
                          ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.short}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={monoMode}
                  onClick={onToggleMono}
                  className="flex w-full items-center justify-between text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span>Pure monochrome mode</span>
                  <span
                    className={`flex h-4 w-7 items-center rounded-full border p-0.5 transition-colors ${
                      monoMode ? 'justify-end border-[var(--cta-bg)] bg-[var(--cta-bg)]' : 'justify-start border-[var(--border-grid)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${monoMode ? 'bg-[var(--cta-text)]' : 'bg-[var(--text-muted)]'}`} />
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={showBlastBadges}
                  onClick={onToggleBlastBadges}
                  className="flex w-full items-center justify-between text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span>Blast-radius badges</span>
                  <span
                    className={`flex h-4 w-7 items-center rounded-full border p-0.5 transition-colors ${
                      showBlastBadges ? 'justify-end border-[var(--cta-bg)] bg-[var(--cta-bg)]' : 'justify-start border-[var(--border-grid)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${showBlastBadges ? 'bg-[var(--cta-text)]' : 'bg-[var(--text-muted)]'}`} />
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={highContrast}
                  onClick={onToggleHighContrast}
                  className="flex w-full items-center justify-between text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span>High contrast grids</span>
                  <span
                    className={`flex h-4 w-7 items-center rounded-full border p-0.5 transition-colors ${
                      highContrast ? 'justify-end border-[var(--cta-bg)] bg-[var(--cta-bg)]' : 'justify-start border-[var(--border-grid)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${highContrast ? 'bg-[var(--cta-text)]' : 'bg-[var(--text-muted)]'}`} />
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1 border-t border-[var(--border-subtle)] pt-2 text-[9.5px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1"><span className="kbd-cap">J/K</span> Node</span>
                <span className="inline-flex items-center gap-1"><span className="kbd-cap">H/L</span> Phase</span>
                <span className="inline-flex items-center gap-1"><span className="kbd-cap">M</span> Core</span>
                <span className="inline-flex items-center gap-1"><span className="kbd-cap">F</span> Focus</span>
                <span className="inline-flex items-center gap-1"><span className="kbd-cap">T</span> Theme</span>
                <span className="inline-flex items-center gap-1"><span className="kbd-cap">R</span> Fit</span>
              </div>
            </div>
          </div>
        </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
