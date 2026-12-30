import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { Network, Compass, TrendingUp, Users, Terminal, BookOpen } from 'lucide-react';
import { ALL_NODES, CASE_STUDY_MAP, NODE_MAP, PHASES, ROLE_TRACK_MAP, validateGraphData } from './data';
import { downloadBlob, loadPrefs, savePrefs } from './lib/storage';
import {
  VALID_CASE_STUDIES,
  VALID_EDGE_STYLES,
  VALID_FONTS,
  VALID_GRIDS,
  VALID_HOPS,
  VALID_LANGS,
  VALID_ROLE_TRACKS,
  VALID_SIZES,
  VALID_THEMES,
  VALID_TREES,
  sanitizePrefs,
} from './lib/sanitizePrefs';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IconRail } from './components/IconRail';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { GraphCanvas, type GraphCanvasHandle, type PendingCameraAction } from './components/GraphCanvas';
import type { CameraState } from './hooks/usePanZoom';
import { InspectorDrawer } from './components/InspectorDrawer';
import { CommandPalette } from './components/CommandPalette';
import type { CaseStudyId, CompanySize, EdgeStyle, FontPreset, LangMode, PersistedPrefs, PhaseId, RoleTrackId, ThemeMode, TreeStyle, ViewId } from './types/production';

const WalkthroughView = lazy(() =>
  import('./components/WalkthroughView').then((m) => ({ default: m.WalkthroughView }))
);
const EvolutionView = lazy(() =>
  import('./components/EvolutionView').then((m) => ({ default: m.EvolutionView }))
);
const MatrixView = lazy(() =>
  import('./components/MatrixView').then((m) => ({ default: m.MatrixView }))
);
const SimulatorView = lazy(() =>
  import('./components/SimulatorView').then((m) => ({ default: m.SimulatorView }))
);
const GlossaryDocsView = lazy(() =>
  import('./components/GlossaryDocsView').then((m) => ({ default: m.GlossaryDocsView }))
);

function ViewFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-void)]">
      <div className="flex items-center gap-2.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-panel)] px-4 py-2.5 font-mono text-[11.5px] text-[var(--text-secondary)]">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--cta-bg)]" aria-hidden="true" />
        Loading view...
      </div>
    </div>
  );
}

const VIEW_TITLES: Record<ViewId, string> = {
  graph: 'A to Z Tree | ShipTree',
  walkthrough: 'Guided Walkthrough | ShipTree',
  evolution: '1 Person to Tech Giant | ShipTree',
  matrix: 'Teams & RACI | ShipTree',
  simulator: 'Labs & Simulators | ShipTree',
  glossary: 'Glossary & Docs | ShipTree',
};

const VALID_VIEWS = new Set<ViewId>(['graph', 'walkthrough', 'evolution', 'matrix', 'simulator', 'glossary']);

function readInitialUrlState() {
  if (typeof window === 'undefined') return {};
  const sp = new URLSearchParams(window.location.search);
  const view = sp.get('view') as ViewId | null;
  const node = sp.get('node');
  const size = sp.get('size') as CompanySize | null;
  const tree = sp.get('tree') as TreeStyle | null;
  const theme = sp.get('theme') as ThemeMode | null;
  const role = sp.get('role') as RoleTrackId | null;
  const cs = sp.get('case') as CaseStudyId | null;
  const lang = sp.get('lang') as LangMode | null;
  const font = sp.get('font') as FontPreset | null;
  const edge = sp.get('edge') as EdgeStyle | null;
  const hopsNum = Number(sp.get('hops'));
  const grid = sp.get('grid') as 'dots' | 'lines' | 'none' | null;
  const mode = sp.get('mode');
  const validNode = node && Object.hasOwn(NODE_MAP, node) ? node : undefined;

  return {
    view: view && VALID_VIEWS.has(view) ? view : undefined,
    node: validNode,
    size: size && VALID_SIZES.has(size) ? size : undefined,
    tree: tree && VALID_TREES.has(tree) ? tree : undefined,
    theme: theme && VALID_THEMES.has(theme) ? theme : undefined,
    role: role && VALID_ROLE_TRACKS.has(role) ? role : undefined,
    caseStudy: cs && VALID_CASE_STUDIES.has(cs) ? cs : undefined,
    lang: lang && VALID_LANGS.has(lang) ? lang : undefined,
    font: font && VALID_FONTS.has(font) ? font : undefined,
    edge: edge && VALID_EDGE_STYLES.has(edge) ? edge : undefined,
    hops: VALID_HOPS.has(hopsNum as 1 | 2 | 4) ? (hopsNum as 1 | 2 | 4) : undefined,
    grid: grid && VALID_GRIDS.has(grid) ? grid : undefined,
    mono: sp.get('mono') === '1' ? true : undefined,
    hc: sp.get('hc') === '1' ? true : undefined,
    focus: sp.get('focus') === '1' ? true : undefined,
    blast: sp.get('blast') === '1' ? true : undefined,
    embed: sp.get('embed') === '1',
    fresher: mode === 'fresher' ? true : mode === 'full' ? false : undefined,
  };
}

export function App() {
  const urlInit = useMemo(() => readInitialUrlState(), []);
  const initialView: ViewId = urlInit.view ?? 'graph';
  const initialNode = initialView === 'graph' ? urlInit.node ?? null : null;

  const [prefs, setPrefs] = useState<PersistedPrefs>(() => {
    const base = loadPrefs();
    const merged: PersistedPrefs = {
      ...base,
      ...(urlInit.size ? { companySize: urlInit.size } : {}),
      ...(urlInit.tree ? { treeStyle: urlInit.tree } : {}),
      ...(urlInit.theme ? { theme: urlInit.theme } : {}),
      ...(urlInit.role ? { roleTrack: urlInit.role } : {}),
      ...(urlInit.caseStudy ? { caseStudy: urlInit.caseStudy } : {}),
      ...(urlInit.lang ? { langMode: urlInit.lang } : {}),
      ...(urlInit.font ? { fontPreset: urlInit.font } : {}),
      ...(urlInit.edge ? { edgeStyle: urlInit.edge } : {}),
      ...(urlInit.hops ? { hopDistance: urlInit.hops } : {}),
      ...(urlInit.grid ? { gridStyle: urlInit.grid } : {}),
      ...(urlInit.mono !== undefined ? { monoMode: urlInit.mono } : {}),
      ...(urlInit.hc !== undefined ? { highContrast: urlInit.hc } : {}),
      ...(urlInit.focus !== undefined ? { focusMode: urlInit.focus } : {}),
      ...(urlInit.blast !== undefined ? { showBlastBadges: urlInit.blast } : {}),
      ...(urlInit.fresher !== undefined ? { fresherOnly: urlInit.fresher } : {}),
    };
    if (initialNode) {
      const targetPhase = NODE_MAP[initialNode]?.phaseId;
      if (targetPhase && merged.collapsedPhases.includes(targetPhase)) {
        merged.collapsedPhases = merged.collapsedPhases.filter((p) => p !== targetPhase);
      }
    }
    return merged;
  });

  const [activeView, setActiveView] = useState<ViewId>(initialView);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(initialNode);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [focusedTermId, setFocusedTermId] = useState<string | null>(null);
  const [failureNodeId, setFailureNodeId] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState('');
  const savedCamerasRef = useRef<Partial<Record<TreeStyle, CameraState>>>({});
  const isEmbed = Boolean(urlInit.embed);

  const actionSeqRef = useRef(initialNode ? 1 : 0);
  const [pendingAction, setPendingAction] = useState<PendingCameraAction | null>(() =>
    initialNode ? { type: 'node', id: initialNode, seq: 1 } : null
  );

  const canvasRef = useRef<GraphCanvasHandle | null>(null);

  const queueCameraAction = useCallback((type: PendingCameraAction['type'], id?: string) => {
    actionSeqRef.current += 1;
    setPendingAction({ type, id, seq: actionSeqRef.current });
  }, []);

  const consumePendingAction = useCallback((seq: number) => {
    setPendingAction((cur) => (cur && cur.seq === seq ? null : cur));
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV) {
      const issues = validateGraphData();
      if (issues.length > 0) console.warn('[ShipTree] Graph integrity issues:', issues);
    }
  }, []);

  // Recover gracefully when a mid-session deploy replaces hashed lazy chunks
  useEffect(() => {
    const onPreloadError = () => {
      window.location.reload();
    };
    window.addEventListener('vite:preloadError', onPreloadError);
    return () => window.removeEventListener('vite:preloadError', onPreloadError);
  }, []);

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.dataset.mono = String(prefs.monoMode);
    document.documentElement.dataset.highContrast = String(prefs.highContrast);
    document.documentElement.dataset.font = prefs.fontPreset;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', prefs.theme === 'light' ? '#ffffff' : '#000000');
  }, [prefs.theme, prefs.monoMode, prefs.highContrast, prefs.fontPreset]);

  // URL Deep-Linking sync preserving window.location.hash
  useEffect(() => {
    const sp = new URLSearchParams();
    if (isEmbed) sp.set('embed', '1');
    if (activeView !== 'graph') sp.set('view', activeView);
    if (selectedNodeId) sp.set('node', selectedNodeId);
    if (prefs.fresherOnly) sp.set('mode', 'fresher');
    if (prefs.companySize !== 'all') sp.set('size', prefs.companySize);
    if (prefs.roleTrack !== 'all') sp.set('role', prefs.roleTrack);
    if (prefs.caseStudy !== 'none') sp.set('case', prefs.caseStudy);
    if (prefs.treeStyle !== 'horizontal') sp.set('tree', prefs.treeStyle);
    if (prefs.theme !== 'dark') sp.set('theme', prefs.theme);
    if (prefs.langMode !== 'en') sp.set('lang', prefs.langMode);
    if (prefs.fontPreset !== 'geist') sp.set('font', prefs.fontPreset);
    if (prefs.edgeStyle !== 'bezier') sp.set('edge', prefs.edgeStyle);
    if (prefs.hopDistance !== 2) sp.set('hops', String(prefs.hopDistance));
    if (prefs.gridStyle !== 'dots') sp.set('grid', prefs.gridStyle);
    if (prefs.monoMode) sp.set('mono', '1');
    if (prefs.highContrast) sp.set('hc', '1');
    if (prefs.focusMode) sp.set('focus', '1');
    if (prefs.showBlastBadges) sp.set('blast', '1');
    const qs = sp.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [
    isEmbed,
    activeView,
    selectedNodeId,
    prefs.fresherOnly,
    prefs.companySize,
    prefs.roleTrack,
    prefs.caseStudy,
    prefs.treeStyle,
    prefs.theme,
    prefs.langMode,
    prefs.fontPreset,
    prefs.edgeStyle,
    prefs.hopDistance,
    prefs.gridStyle,
    prefs.monoMode,
    prefs.highContrast,
    prefs.focusMode,
    prefs.showBlastBadges,
  ]);

  useEffect(() => {
    document.title = VIEW_TITLES[activeView];
  }, [activeView]);

  const learnedSet = useMemo(() => new Set(prefs.learnedIds), [prefs.learnedIds]);
  const bookmarkSet = useMemo(() => new Set(prefs.bookmarkedIds), [prefs.bookmarkedIds]);

  const copyShareUrl = useCallback(async (nodeOverride?: string): Promise<boolean> => {
    const sp = new URLSearchParams(window.location.search);
    if (nodeOverride) {
      sp.set('view', 'graph');
      sp.set('node', nodeOverride);
    }
    const qs = sp.toString();
    const url = `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    try {
      await navigator.clipboard.writeText(url);
      setLiveStatus('Copied shareable deep link');
      return true;
    } catch {
      setLiveStatus('Clipboard unavailable: copy URL from the address bar');
      return false;
    }
  }, []);

  const toggleLearned = useCallback((id: string) => {
    if (!Object.hasOwn(NODE_MAP, id)) return;
    const exists = learnedSet.has(id);
    setPrefs((prev) => ({
      ...prev,
      learnedIds: prev.learnedIds.includes(id)
        ? prev.learnedIds.filter((x) => x !== id)
        : [...prev.learnedIds, id],
    }));
    setLiveStatus(exists ? 'Removed from learned nodes' : 'Marked node as learned');
  }, [learnedSet]);

  const toggleBookmark = useCallback((id: string) => {
    if (!Object.hasOwn(NODE_MAP, id)) return;
    setPrefs((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((x) => x !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  }, []);

  const recordQuizAnswer = useCallback((_correct: boolean, nextStreak: number) => {
    setPrefs((prev) => ({
      ...prev,
      quizAnswered: prev.quizAnswered + 1,
      quizBestStreak: Math.max(prev.quizBestStreak, nextStreak),
    }));
  }, []);

  const saveNodeNote = useCallback((nodeId: string, text: string) => {
    if (!Object.hasOwn(NODE_MAP, nodeId)) return;
    setPrefs((prev) => ({
      ...prev,
      nodeNotes: { ...prev.nodeNotes, [nodeId]: text },
    }));
  }, []);

  const saveToolOverride = useCallback((nodeId: string, text: string) => {
    if (!Object.hasOwn(NODE_MAP, nodeId)) return;
    setPrefs((prev) => ({
      ...prev,
      teamToolOverrides: { ...prev.teamToolOverrides, [nodeId]: text },
    }));
  }, []);

  const toggleChecklist = useCallback((id: string) => {
    setPrefs((prev) => {
      const exists = prev.checklistIds.includes(id);
      return {
        ...prev,
        checklistIds: exists
          ? prev.checklistIds.filter((x) => x !== id)
          : [...prev.checklistIds, id],
      };
    });
  }, []);

  const toggleCollapsePhase = useCallback((id: PhaseId) => {
    setPrefs((prev) => {
      const exists = prev.collapsedPhases.includes(id);
      return {
        ...prev,
        collapsedPhases: exists
          ? prev.collapsedPhases.filter((x) => x !== id)
          : [...prev.collapsedPhases, id],
      };
    });
  }, []);

  const expandPhase = useCallback((id: PhaseId) => {
    setPrefs((prev) =>
      prev.collapsedPhases.includes(id)
        ? { ...prev, collapsedPhases: prev.collapsedPhases.filter((p) => p !== id) }
        : prev
    );
  }, []);

  const expandAllPhases = useCallback(() => {
    setPrefs((prev) => ({ ...prev, collapsedPhases: [] }));
    setLiveStatus('Expanded all 12 phases');
  }, []);

  const collapseAllPhases = useCallback(() => {
    setPrefs((prev) => ({ ...prev, collapsedPhases: PHASES.map((p) => p.id) }));
    setLiveStatus('Collapsed all phases');
  }, []);

  const handleSelectNode = useCallback((nodeId: string) => {
    if (!Object.hasOwn(NODE_MAP, nodeId)) return;
    const target = NODE_MAP[nodeId];
    setSelectedNodeId(nodeId);
    expandPhase(target.phaseId);
    if (activeView !== 'graph') setActiveView('graph');
    queueCameraAction('node', nodeId);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) setSidebarOpen(false);
  }, [activeView, expandPhase, queueCameraAction]);

  const handleJumpToPhase = useCallback((phaseId: PhaseId) => {
    expandPhase(phaseId);
    if (activeView !== 'graph') setActiveView('graph');
    queueCameraAction('phase', phaseId);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) setSidebarOpen(false);
  }, [activeView, expandPhase, queueCameraAction]);

  const handleJumpToGlossary = useCallback((termId: string) => {
    setFocusedTermId(termId);
    setSelectedNodeId(null);
    setActiveView('glossary');
  }, []);

  const toggleFresher = useCallback(() => {
    setPrefs((prev) => ({ ...prev, fresherOnly: !prev.fresherOnly }));
  }, []);

  const toggleFocus = useCallback(() => {
    setPrefs((prev) => ({ ...prev, focusMode: !prev.focusMode }));
  }, []);

  const toggleMono = useCallback(() => {
    setPrefs((prev) => ({ ...prev, monoMode: !prev.monoMode }));
  }, []);

  const toggleHighContrast = useCallback(() => {
    setPrefs((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, theme }));
  }, []);

  const setCompanySize = useCallback((companySize: CompanySize) => {
    setPrefs((prev) => ({ ...prev, companySize }));
  }, []);

  const setRoleTrack = useCallback((roleTrack: RoleTrackId) => {
    setPrefs((prev) => ({ ...prev, roleTrack }));
  }, []);

  const setCaseStudy = useCallback((caseStudy: CaseStudyId) => {
    setPrefs((prev) => ({ ...prev, caseStudy }));
  }, []);

  const setFontPreset = useCallback((fontPreset: FontPreset) => {
    setPrefs((prev) => ({ ...prev, fontPreset }));
  }, []);

  const setLangMode = useCallback((langMode: LangMode) => {
    setPrefs((prev) => ({ ...prev, langMode }));
  }, []);

  const exportBlueprintPack = useCallback(() => {
    const pack = {
      app: 'ShipTree',
      version: '0.7.0',
      exportedAt: new Date().toISOString(),
      companySize: prefs.companySize,
      caseStudy: prefs.caseStudy,
      roleTrack: prefs.roleTrack,
      learnedIds: prefs.learnedIds,
      bookmarkedIds: prefs.bookmarkedIds,
      checklistIds: prefs.checklistIds,
      nodeNotes: prefs.nodeNotes,
      teamToolOverrides: prefs.teamToolOverrides,
    };
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `shiptree-team-pack-${prefs.companySize}.json`);
    setLiveStatus('Exported Team Blueprint JSON pack');
  }, [prefs]);

  const importBlueprintPack = useCallback(async (file: File) => {
    try {
      if (file.size > 2 * 1024 * 1024) {
        setLiveStatus('Import failed: pack exceeds 2 MB limit');
        return;
      }
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setLiveStatus('Import failed: expected a JSON object');
        return;
      }
      setPrefs((prev) => sanitizePrefs(parsed, prev));
      setLiveStatus(`Imported pack: ${file.name}`);
    } catch {
      setLiveStatus('Import failed: invalid JSON blueprint pack');
    }
  }, []);

  const toggleBlastBadges = useCallback(() => {
    setPrefs((prev) => ({ ...prev, showBlastBadges: !prev.showBlastBadges }));
  }, []);

  const setTreeStyle = useCallback((treeStyle: TreeStyle) => {
    setPrefs((prev) => ({ ...prev, treeStyle }));
  }, []);

  const toggleEdgeStyle = useCallback(() => {
    setPrefs((prev) => ({ ...prev, edgeStyle: prev.edgeStyle === 'bezier' ? 'orthogonal' : 'bezier' }));
  }, []);

  const setHopDistance = useCallback((hopDistance: 1 | 2 | 4) => {
    setPrefs((prev) => ({ ...prev, hopDistance }));
  }, []);

  // Filter Vim J/K navigation nodes by ALL active canvas filters
  const orderedNodes = useMemo(() => {
    const roleSet = prefs.roleTrack !== 'all' ? ROLE_TRACK_MAP[prefs.roleTrack].nodeIds : null;
    const caseSet = prefs.caseStudy !== 'none' ? CASE_STUDY_MAP[prefs.caseStudy].nodeIds : null;
    return ALL_NODES.filter((n) => {
      if (prefs.fresherOnly && !n.fresherEssential) return false;
      if (roleSet && !roleSet.has(n.id)) return false;
      if (caseSet && !caseSet.has(n.id)) return false;
      return true;
    });
  }, [prefs.fresherOnly, prefs.roleTrack, prefs.caseStudy]);

  const stepNode = useCallback(
    (delta: 1 | -1) => {
      if (orderedNodes.length === 0) return;
      const curIdx = selectedNodeId ? orderedNodes.findIndex((n) => n.id === selectedNodeId) : -1;
      const nextIdx =
        curIdx === -1
          ? delta === 1
            ? 0
            : orderedNodes.length - 1
          : (curIdx + delta + orderedNodes.length) % orderedNodes.length;
      const nextNode = orderedNodes[nextIdx];
      handleSelectNode(nextNode.id);
      setLiveStatus(`Node ${nextIdx + 1} of ${orderedNodes.length}: ${nextNode.title}`);
    },
    [orderedNodes, selectedNodeId, handleSelectNode]
  );

  const stepPhase = useCallback(
    (delta: 1 | -1) => {
      const currentPhaseId = selectedNodeId ? NODE_MAP[selectedNodeId]?.phaseId : null;
      const curIdx = currentPhaseId ? PHASES.findIndex((p) => p.id === currentPhaseId) : -1;
      const nextIdx =
        curIdx === -1
          ? delta === 1
            ? 0
            : PHASES.length - 1
          : (curIdx + delta + PHASES.length) % PHASES.length;
      const nextPhase = PHASES[nextIdx];
      handleJumpToPhase(nextPhase.id);
      setLiveStatus(`Phase ${nextPhase.index}: ${nextPhase.title}`);
    },
    [selectedNodeId, handleJumpToPhase]
  );

  const toggleFlowDots = useCallback(() => {
    setPrefs((prev) => ({ ...prev, showFlowDots: !prev.showFlowDots }));
  }, []);

  const cycleGridStyle = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      gridStyle: prev.gridStyle === 'dots' ? 'lines' : prev.gridStyle === 'lines' ? 'none' : 'dots',
    }));
  }, []);

  const handleFitAll = useCallback(() => {
    if (activeView !== 'graph') setActiveView('graph');
    queueCameraAction('fitAll');
  }, [activeView, queueCameraAction]);

  const handleSwitchView = useCallback((nextView: ViewId) => {
    setActiveView(nextView);
    if (nextView !== 'graph') {
      setSelectedNodeId(null);
      setFailureNodeId(null);
    }
  }, []);

  // Single centralized Escape precedence
  const handleEscape = useCallback(() => {
    if (cmdOpen) {
      setCmdOpen(false);
      return;
    }
    if (activeView === 'graph' && canvasRef.current?.dismissTransient()) {
      return;
    }
    if (failureNodeId) {
      setFailureNodeId(null);
      return;
    }
    if (selectedNodeId) {
      setSelectedNodeId(null);
    }
  }, [cmdOpen, activeView, failureNodeId, selectedNodeId]);

  useKeyboardShortcuts({
    modalOpen: cmdOpen,
    activeView,
    onOpenCommand: () => setCmdOpen(true),
    onEscape: handleEscape,
    onToggleFocus: toggleFocus,
    onResetCamera: handleFitAll,
    onSwitchView: handleSwitchView,
    onToggleFresher: toggleFresher,
    onToggleTheme: toggleTheme,
    onExpandAll: expandAllPhases,
    onCollapseAll: collapseAllPhases,
    onNextNode: () => stepNode(1),
    onPrevNode: () => stepNode(-1),
    onNextPhase: () => stepPhase(1),
    onPrevPhase: () => stepPhase(-1),
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg-void)] text-[var(--text-primary)]">
        <a href="#workspace-main" className="skip-link visually-hidden">
          Skip to main workspace
        </a>

        <div role="status" aria-live="polite" className="visually-hidden">
          {liveStatus}
        </div>

        {!isEmbed && (
          <IconRail
            activeView={activeView}
            onSelectView={handleSwitchView}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((o) => !o)}
            onOpenCommand={() => setCmdOpen(true)}
            monoMode={prefs.monoMode}
            onToggleMono={toggleMono}
            fresherOnly={prefs.fresherOnly}
            onToggleFresher={toggleFresher}
            theme={prefs.theme}
            onToggleTheme={toggleTheme}
          />
        )}

        {!isEmbed && (
          <Sidebar
            open={sidebarOpen}
            onCloseMobile={() => setSidebarOpen(false)}
            selectedNodeId={selectedNodeId}
            onSelectNode={handleSelectNode}
            onJumpToPhase={handleJumpToPhase}
            onOpenCommand={() => setCmdOpen(true)}
            learnedSet={learnedSet}
            bookmarkedSet={bookmarkSet}
            totalNodes={ALL_NODES.length}
            fresherOnly={prefs.fresherOnly}
            onToggleFresher={toggleFresher}
            showFlowDots={prefs.showFlowDots}
            onToggleFlowDots={toggleFlowDots}
            focusMode={prefs.focusMode}
            onToggleFocus={toggleFocus}
            monoMode={prefs.monoMode}
            onToggleMono={toggleMono}
            highContrast={prefs.highContrast}
            onToggleHighContrast={toggleHighContrast}
            theme={prefs.theme}
            onSetTheme={setTheme}
            companySize={prefs.companySize}
            onSetCompanySize={setCompanySize}
            roleTrack={prefs.roleTrack}
            onSetRoleTrack={setRoleTrack}
            caseStudy={prefs.caseStudy}
            onSetCaseStudy={setCaseStudy}
            fontPreset={prefs.fontPreset}
            onSetFontPreset={setFontPreset}
            langMode={prefs.langMode}
            onSetLangMode={setLangMode}
            onExportPack={exportBlueprintPack}
            onImportPack={importBlueprintPack}
            showBlastBadges={prefs.showBlastBadges}
            onToggleBlastBadges={toggleBlastBadges}
            onExpandAllPhases={expandAllPhases}
            onCollapseAllPhases={collapseAllPhases}
            onResetCamera={handleFitAll}
            onCopyShareLink={() => copyShareUrl()}
            onOpenView={handleSwitchView}
            activeView={activeView}
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {!isEmbed && (
            <TopBar
              activeView={activeView}
              onSelectView={handleSwitchView}
              sidebarOpen={sidebarOpen}
              onToggleSidebar={() => setSidebarOpen((o) => !o)}
              onOpenCommand={() => setCmdOpen(true)}
              totalNodes={ALL_NODES.length}
              learnedCount={learnedSet.size}
              fresherOnly={prefs.fresherOnly}
              onToggleFresher={toggleFresher}
              theme={prefs.theme}
              onToggleTheme={toggleTheme}
            />
          )}

          <main id="workspace-main" tabIndex={-1} className="relative flex-1 overflow-hidden focus:outline-none">
            <ErrorBoundary>
              <Suspense fallback={<ViewFallback />}>
                <AnimatePresence mode="wait">
                  {activeView === 'graph' && (
                    <motion.div key="view-graph" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="h-full w-full">
                      <GraphCanvas
                        ref={canvasRef}
                        selectedNodeId={selectedNodeId}
                        onSelectNode={handleSelectNode}
                        onClearSelection={() => setSelectedNodeId(null)}
                        collapsedPhases={prefs.collapsedPhases}
                        onToggleCollapsePhase={toggleCollapsePhase}
                        onExpandPhase={expandPhase}
                        learnedSet={learnedSet}
                        fresherOnly={prefs.fresherOnly}
                        focusMode={prefs.focusMode}
                        showFlowDots={prefs.showFlowDots}
                        gridStyle={prefs.gridStyle}
                        onCycleGridStyle={cycleGridStyle}
                        treeStyle={prefs.treeStyle}
                        onSetTreeStyle={setTreeStyle}
                        edgeStyle={prefs.edgeStyle}
                        onToggleEdgeStyle={toggleEdgeStyle}
                        hopDistance={prefs.hopDistance}
                        onSetHopDistance={setHopDistance}
                        companySize={prefs.companySize}
                        roleTrack={prefs.roleTrack}
                        caseStudy={prefs.caseStudy}
                        showBlastBadges={prefs.showBlastBadges}
                        theme={prefs.theme}
                        monoMode={prefs.monoMode}
                        langMode={prefs.langMode}
                        embedMode={isEmbed}
                        failureNodeId={failureNodeId}
                        onStopFailure={() => setFailureNodeId(null)}
                        savedCamerasRef={savedCamerasRef}
                        pendingAction={pendingAction}
                        onConsumePendingAction={consumePendingAction}
                      />
                    </motion.div>
                  )}

                  {activeView === 'walkthrough' && (
                    <motion.div key="view-walkthrough" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="h-full w-full">
                      <WalkthroughView onOpenNodeInGraph={handleSelectNode} companySize={prefs.companySize} />
                    </motion.div>
                  )}

                  {activeView === 'evolution' && (
                    <motion.div key="view-evolution" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="h-full w-full">
                      <EvolutionView
                        onOpenNodeInGraph={handleSelectNode}
                        onApplySizeLens={(sz) => {
                          setCompanySize(sz);
                          handleSwitchView('graph');
                          queueCameraAction('fitAll');
                        }}
                      />
                    </motion.div>
                  )}

                  {activeView === 'matrix' && (
                    <motion.div key="view-matrix" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="h-full w-full">
                      <MatrixView onOpenNodeInGraph={handleSelectNode} companySize={prefs.companySize} />
                    </motion.div>
                  )}

                  {activeView === 'simulator' && (
                    <motion.div key="view-simulator" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="h-full w-full">
                      <SimulatorView companySize={prefs.companySize} />
                    </motion.div>
                  )}

                  {activeView === 'glossary' && (
                    <motion.div key="view-glossary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="h-full w-full">
                      <GlossaryDocsView
                        focusedTermId={focusedTermId}
                        onClearFocusedTerm={() => setFocusedTermId(null)}
                        onOpenNodeInGraph={handleSelectNode}
                        checklistIds={prefs.checklistIds}
                        onToggleChecklist={toggleChecklist}
                        learnedIds={prefs.learnedIds}
                        companySize={prefs.companySize}
                        quizBestStreak={prefs.quizBestStreak}
                        quizAnswered={prefs.quizAnswered}
                        onRecordQuizAnswer={recordQuizAnswer}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Suspense>
            </ErrorBoundary>
          </main>

          {!isEmbed && (
            <nav
              aria-label="Mobile view switcher"
              className="flex items-center justify-around border-t border-[var(--border-grid)] bg-[var(--bg-rail)] py-1.5 md:hidden"
            >
              {(
                [
                  ['graph', 'Tree', Network],
                  ['walkthrough', 'Story', Compass],
                  ['evolution', 'Scale', TrendingUp],
                  ['matrix', 'RACI', Users],
                  ['simulator', 'Labs', Terminal],
                  ['glossary', 'Docs', BookOpen],
                ] as const
              ).map(([id, label, Icon]) => {
                const active = activeView === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSwitchView(id)}
                    className={`flex flex-col items-center gap-0.5 rounded px-2 py-1 text-[10px] ${
                      active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        <InspectorDrawer
          nodeId={selectedNodeId}
          onClose={() => setSelectedNodeId(null)}
          onSelectNode={handleSelectNode}
          onJumpToGlossary={handleJumpToGlossary}
          learned={selectedNodeId ? learnedSet.has(selectedNodeId) : false}
          onToggleLearned={toggleLearned}
          bookmarked={selectedNodeId ? bookmarkSet.has(selectedNodeId) : false}
          onToggleBookmark={toggleBookmark}
          companySize={prefs.companySize}
          onCopyNodeLink={(id) => copyShareUrl(id)}
          noteText={selectedNodeId ? prefs.nodeNotes[selectedNodeId] ?? '' : ''}
          onSaveNote={saveNodeNote}
          toolOverride={selectedNodeId ? prefs.teamToolOverrides[selectedNodeId] ?? '' : ''}
          onSaveToolOverride={saveToolOverride}
          theme={prefs.theme}
          embedMode={isEmbed}
          failureActive={Boolean(selectedNodeId && failureNodeId === selectedNodeId)}
          onToggleFailure={(id) => setFailureNodeId((cur) => (cur === id ? null : id))}
        />

        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          onSelectNode={handleSelectNode}
          onSelectView={handleSwitchView}
          onJumpToGlossary={handleJumpToGlossary}
          onToggleFresher={toggleFresher}
          onToggleFocus={toggleFocus}
          onToggleMono={toggleMono}
          onToggleTheme={toggleTheme}
          onSetTreeStyle={setTreeStyle}
          onSetCompanySize={setCompanySize}
          onFitAll={handleFitAll}
          fresherOnly={prefs.fresherOnly}
          focusMode={prefs.focusMode}
          monoMode={prefs.monoMode}
          theme={prefs.theme}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
