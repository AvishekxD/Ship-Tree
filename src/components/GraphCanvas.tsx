import { useEffect, useImperativeHandle, forwardRef, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronRight,
  ChevronLeft,
  Grid3X3,
  CircleDot,
  Sparkles,
  Columns3,
  Rows3,
  Orbit,
  Map as MapIcon,
  ChevronDown,
} from 'lucide-react';
import { PHASE_MAP, traceLineage, getSizeVerdict, SIZE_META, ROLE_TRACK_MAP, getBlastRadius } from '../data';
import { computeGraphLayout } from '../lib/layout';
import { usePanZoom } from '../hooks/usePanZoom';
import { GraphNode } from './GraphNode';
import { ShipTreeLogo } from './ShipTreeLogo';
import type { CompanySize, EdgeType, PhaseId, RoleTrackId, TreeStyle } from '../types/production';

export interface GraphCanvasHandle {
  focusPhase: (phaseId: PhaseId) => void;
  focusNode: (nodeId: string) => void;
  fitAll: () => void;
}

interface GraphCanvasProps {
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
  onClearSelection: () => void;
  collapsedPhases: PhaseId[];
  onToggleCollapsePhase: (id: PhaseId) => void;
  learnedSet: Set<string>;
  fresherOnly: boolean;
  focusMode: boolean;
  showFlowDots: boolean;
  gridStyle: 'dots' | 'lines' | 'none';
  onCycleGridStyle: () => void;
  treeStyle: TreeStyle;
  onSetTreeStyle: (s: TreeStyle) => void;
  companySize: CompanySize;
  roleTrack: RoleTrackId;
  showBlastBadges: boolean;
}

const EDGE_COLOR: Record<EdgeType, string> = {
  flow: 'var(--edge-flow)',
  gate: 'var(--edge-gate)',
  review: 'var(--edge-muted)',
  feedback: 'var(--edge-flow)',
  escalation: '#ef4444',
  data: 'var(--edge-muted)',
};

export const GraphCanvas = forwardRef<GraphCanvasHandle, GraphCanvasProps>(function GraphCanvas(
  {
    selectedNodeId,
    onSelectNode,
    onClearSelection,
    collapsedPhases,
    onToggleCollapsePhase,
    learnedSet,
    fresherOnly,
    focusMode,
    showFlowDots,
    gridStyle,
    onCycleGridStyle,
    treeStyle,
    onSetTreeStyle,
    companySize,
    roleTrack,
    showBlastBadges,
  },
  ref
) {
  const activeRoleTrack = ROLE_TRACK_MAP[roleTrack];
  const layout = useMemo(
    () => computeGraphLayout(collapsedPhases, treeStyle),
    [collapsedPhases, treeStyle]
  );
  const { camera, isDragging, viewportRef, zoomBy, fitBox, focusPoint, consumeDragMoved, handlers } =
    usePanZoom({ x: 24, y: 12, scale: 0.78 });
  const [mapOpen, setMapOpen] = useState(true);
  const miniDraggingRef = useRef(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const animateFlow = showFlowDots && !prefersReducedMotion;

  const lineage = useMemo(() => {
    if (!selectedNodeId) return null;
    return traceLineage(selectedNodeId);
  }, [selectedNodeId]);

  // Reframe nicely only when treeStyle switches (read current layout dimensions via ref)
  const layoutSizeRef = useRef({ width: layout.width, height: layout.height });
  layoutSizeRef.current = { width: layout.width, height: layout.height };
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      if (treeStyle === 'horizontal') {
        fitBox(20, 12, 1220, 820, 20);
      } else if (treeStyle === 'vertical') {
        fitBox(32, 16, 1290, 920, 20);
      } else {
        const { width, height } = layoutSizeRef.current;
        fitBox(420, 420, width - 840, height - 840, 28);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [treeStyle, fitBox]);

  useImperativeHandle(
    ref,
    () => ({
      focusPhase(phaseId: PhaseId) {
        const col = layout.columns.find((c) => c.phase.id === phaseId);
        if (!col) return;
        if (treeStyle === 'radial' && col.hubX !== undefined && col.hubY !== undefined) {
          focusPoint(col.hubX, col.hubY, 0.72);
          return;
        }
        fitBox(col.x - 16, col.y - 12, Math.max(col.width + 80, 420), Math.min(col.height + 60, 980), 40);
      },
      focusNode(nodeId: string) {
        const pos = layout.nodeLookup[nodeId];
        if (!pos) return;
        focusPoint(pos.cx, pos.cy, Math.max(camera.scale, 0.85));
      },
      fitAll() {
        if (treeStyle === 'radial') {
          fitBox(380, 380, layout.width - 760, layout.height - 760, 24);
        } else {
          fitBox(0, 0, layout.width, layout.height, 28);
        }
      },
    }),
    [layout, fitBox, focusPoint, camera.scale, treeStyle]
  );

  const bgClass =
    gridStyle === 'dots'
      ? 'canvas-dot-grid'
      : gridStyle === 'lines'
        ? 'canvas-fine-grid'
        : 'bg-[var(--bg-void)]';

  // Upgraded Interactive Radar Minimap math
  const miniW = treeStyle === 'radial' ? 140 : 204;
  const miniH = treeStyle === 'radial' ? 140 : 88;
  const miniScale = Math.min(miniW / layout.width, miniH / layout.height);
  const miniOffX = (miniW - layout.width * miniScale) / 2;
  const miniOffY = (miniH - layout.height * miniScale) / 2;

  const vp = viewportRef.current;
  const vpW = vp ? vp.clientWidth : 1000;
  const vpH = vp ? vp.clientHeight : 700;
  const viewRectX = miniOffX + (-camera.x / camera.scale) * miniScale;
  const viewRectY = miniOffY + (-camera.y / camera.scale) * miniScale;
  const viewRectW = (vpW / camera.scale) * miniScale;
  const viewRectH = (vpH / camera.scale) * miniScale;

  const panFromMiniPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = (e.clientX - rect.left - miniOffX) / miniScale;
    const wy = (e.clientY - rect.top - miniOffY) / miniScale;
    focusPoint(wx, wy, camera.scale);
  };

  const jumpPreset = (preset: 'all' | 'start' | 'git' | 'cicd' | 'prod' | 'loop' | 'ai') => {
    if (preset === 'all') {
      if (treeStyle === 'radial') {
        fitBox(380, 380, layout.width - 760, layout.height - 760, 24);
      } else {
        fitBox(0, 0, layout.width, layout.height, 28);
      }
      return;
    }
    const targets: Record<Exclude<typeof preset, 'all'>, PhaseId[]> = {
      start: ['strategy', 'design', 'teams'],
      git: ['collab', 'git', 'review'],
      cicd: ['cicd'],
      prod: ['infra', 'sre'],
      loop: ['security', 'growth'],
      ai: ['ai'],
    };
    const cols = layout.columns.filter((c) => targets[preset].includes(c.phase.id));
    if (cols.length === 0) return;
    if (treeStyle === 'radial') {
      const avgX = cols.reduce((acc, c) => acc + (c.hubX ?? c.x), 0) / cols.length;
      const avgY = cols.reduce((acc, c) => acc + (c.hubY ?? c.y), 0) / cols.length;
      focusPoint(avgX, avgY, 0.56);
      return;
    }
    const minX = Math.min(...cols.map((c) => c.x));
    const maxX = Math.max(...cols.map((c) => c.x + c.width));
    const minY = Math.min(...cols.map((c) => c.y));
    const maxY = Math.max(...cols.map((c) => c.y + c.height));
    fitBox(minX - 24, minY - 24, Math.max(maxX - minX + 48, 420), Math.min(maxY - minY + 48, 1080), 28);
  };

  return (
    <div
      ref={viewportRef}
      role="application"
      {...handlers}
      onClick={(e) => {
        // Fix: NEVER clear selected card if user was panning/dragging the tree!
        if (consumeDragMoved()) return;
        const target = e.target as HTMLElement;
        if (target.closest('button, a, input, select, [data-no-pan="true"]')) return;
        if (selectedNodeId) onClearSelection();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && selectedNodeId) onClearSelection();
      }}
      aria-label="Interactive A to Z production tree canvas"
      className={`relative h-full w-full overflow-hidden select-none ${bgClass} ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Top-left: Tree Style Switcher + Camera Presets */}
      <div
        data-no-pan="true"
        className={`pointer-events-auto absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 transition-all ${
          selectedNodeId ? 'max-w-[calc(100%-464px)]' : 'right-3 xl:right-52'
        }`}
      >
        <div
          role="group"
          aria-label="Tree layout style"
          className="flex items-center gap-0.5 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-0.5 backdrop-blur-sm"
        >
          {(
            [
              ['horizontal', 'Pipeline', Columns3],
              ['vertical', 'Cascade', Rows3],
              ['radial', 'Radial', Orbit],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = treeStyle === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSetTreeStyle(id)}
                aria-pressed={active}
                className={`relative flex items-center gap-1 rounded-[4px] px-2 py-1 text-[10.5px] font-medium transition-colors ${
                  active ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tree-style-pill"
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

        <div className="hidden flex-wrap items-center gap-1 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-1 backdrop-blur-sm sm:flex">
          {(
            [
              ['start', '01 to 03'],
              ['git', '04 to 06'],
              ['cicd', '07 CI/CD'],
              ['prod', '08 to 09'],
              ['loop', '10 to 11'],
              ['ai', '12 AI'],
              ['all', 'Fit All'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => jumpPreset(id)}
              className={`font-mono-tabular rounded px-2 py-1 text-[10.5px] font-medium transition-colors ${
                id === 'all'
                  ? 'bg-[var(--cta-bg)] text-[var(--cta-text)] hover:opacity-90'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* GPU-accelerated world container */}
      <div
        style={{
          width: layout.width,
          height: layout.height,
          transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`,
          transformOrigin: '0 0',
          willChange: isDragging ? 'transform' : 'auto',
        }}
        className="relative"
      >
        {/* Phase Containers */}
        {layout.columns.map((col, colIdx) => {
          const { phase, collapsed } = col;

          if (treeStyle === 'radial') {
            return (
              <motion.button
                key={phase.id}
                type="button"
                data-no-pan="true"
                initial={false}
                animate={{ x: col.x, y: col.y, opacity: 1, scale: collapsed ? 0.94 : 1 }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28, delay: colIdx * 0.012 }}
                onClick={() => onToggleCollapsePhase(phase.id)}
                style={{ left: 0, top: 0, width: col.width, height: col.height }}
                className={`pointer-events-auto absolute flex items-center justify-center gap-2 rounded-full border px-3 text-left transition-colors ${
                  collapsed
                    ? 'border-dashed border-[var(--border-strong)] bg-[var(--bg-panel)] opacity-75'
                    : 'border-[var(--border-grid)] bg-[var(--bg-column-head)] hover:border-[var(--text-primary)]'
                }`}
              >
                <span
                  className="semantic-dot h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: phase.accent }}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="font-mono-tabular block text-[9px] uppercase text-[var(--text-muted)]">
                    Phase {phase.index} ({col.nodeCount}) {collapsed ? '· +' : ''}
                  </span>
                  <span className="block truncate text-[12px] font-semibold text-[var(--text-primary)]">
                    {phase.shortTitle}
                  </span>
                </span>
              </motion.button>
            );
          }

          return (
            <motion.section
              key={phase.id}
              aria-label={`Phase ${phase.index}: ${phase.title}`}
              initial={false}
              animate={{ x: col.x, y: col.y, width: col.width, height: col.height }}
              transition={{ type: 'spring', stiffness: 280, damping: 34 }}
              style={{ left: 0, top: 0 }}
              className="pointer-events-none absolute rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-column)]"
            >
              <div
                data-no-pan="true"
                className={`pointer-events-auto flex items-center justify-between rounded-t-lg border-b border-[var(--border-subtle)] bg-[var(--bg-column-head)] ${
                  collapsed && treeStyle === 'horizontal'
                    ? 'flex-col gap-3 px-2 py-3'
                    : 'px-3.5 py-2.5'
                }`}
              >
                {collapsed && treeStyle === 'horizontal' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggleCollapsePhase(phase.id)}
                      aria-label={`Expand ${phase.title}`}
                      className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-grid)] bg-[var(--bg-node)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span
                      className="semantic-dot h-2 w-2 rounded-[2px]"
                      style={{ backgroundColor: phase.accent }}
                      aria-hidden="true"
                    />
                    <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-primary)]">
                      {phase.index}
                    </span>
                    <span
                      style={{ writingMode: 'vertical-rl' }}
                      className="mt-2 rotate-180 whitespace-nowrap text-[11px] font-medium tracking-wide text-[var(--text-secondary)]"
                    >
                      {phase.shortTitle} ({col.nodeCount})
                    </span>
                  </>
                ) : (
                  <>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="semantic-dot h-2 w-2 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: phase.accent }}
                          aria-hidden="true"
                        />
                        <span className="font-mono-tabular text-[10px] font-semibold tracking-wider text-[var(--text-muted)]">
                          PHASE {phase.index}
                        </span>
                        <span className="font-mono-tabular rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9.5px] text-[var(--text-secondary)]">
                          {col.nodeCount}
                        </span>
                      </div>
                      <h2 className="mt-0.5 truncate text-[13px] font-semibold tracking-tight text-[var(--text-primary)]">
                        {phase.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCollapsePhase(phase.id)}
                      aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${phase.title}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                    >
                      {collapsed ? (
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </>
                )}
              </div>

              {!collapsed && treeStyle === 'horizontal' && phase.wideLayout && (
                <div className="grid grid-cols-2 gap-9 border-b border-[var(--border-subtle)] px-4 py-1 font-mono text-[9.5px] uppercase tracking-wider text-[var(--text-muted)]">
                  <span>CI · Quality · Security · Build</span>
                  <span>CD · Envs · E2E · Progressive Rollout</span>
                </div>
              )}
            </motion.section>
          );
        })}

        {/* Radial Center Core Hub (interactive: click to fit entire constellation!) */}
        {treeStyle === 'radial' && layout.centerX !== undefined && layout.centerY !== undefined && (
          <motion.button
            type="button"
            data-no-pan="true"
            onClick={() => jumpPreset('all')}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            style={{
              left: layout.centerX - 118,
              top: layout.centerY - 118,
              width: 236,
              height: 236,
            }}
            aria-label="ShipTree Core: click to fit radial tree"
            className="pointer-events-auto absolute flex flex-col items-center justify-center rounded-full border-2 border-[var(--cta-bg)] bg-[var(--bg-node)] text-center shadow-2xl"
          >
            {animateFlow && (
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.24, 1], opacity: [0.35, 0.04, 0.35] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0 rounded-full border border-[var(--text-primary)]"
              />
            )}
            <ShipTreeLogo className="h-11 w-11 text-[var(--text-primary)]" />
            <div className="mt-2 text-[18px] font-bold tracking-tight text-[var(--text-primary)]">
              ShipTree Core
            </div>
            <div className="font-mono-tabular mt-0.5 text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
              12 Phases · 126 Nodes
            </div>
          </motion.button>
        )}

        {/* SVG Directed Connectors, Radial Tree Branches & FULL-MODE Animated Flow Pulses */}
        <svg
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          <defs>
            <marker
              id="arrow-muted"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 7 4 L 0 6.5 z" fill="var(--arrow-muted)" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 7 4 L 0 6.5 z" fill="var(--edge-active)" />
            </marker>
          </defs>

          {/* Radial orbital guide rings + curved spokes + hub-to-node fan branches */}
          {treeStyle === 'radial' && layout.centerX !== undefined && layout.centerY !== undefined && (
            <g>
              {/* Concentric dashed orbit rings */}
              {[560, 960, 1092, 1224].map((radius, rIdx) => (
                <circle
                  key={radius}
                  cx={layout.centerX}
                  cy={layout.centerY}
                  r={radius}
                  fill="none"
                  stroke="var(--border-grid)"
                  strokeWidth={rIdx === 0 ? 1.8 : 1}
                  strokeDasharray={rIdx === 0 ? '8 6' : '4 10'}
                  opacity={rIdx === 0 ? 0.65 : 0.25}
                  className={animateFlow && rIdx === 0 ? 'edge-dash-animate' : undefined}
                />
              ))}

              {/* Curved tree branches (Core -> Phase Hubs -> Child Nodes) */}
              {layout.branches.map((br, bIdx) => (
                <g key={br.id} opacity={br.isCoreSpoke ? 0.72 : 0.22}>
                  <path
                    d={br.d}
                    fill="none"
                    stroke={br.isCoreSpoke ? br.accent : 'var(--border-strong)'}
                    strokeWidth={br.isCoreSpoke ? 2.2 : 1.1}
                    className="semantic-stroke"
                  />
                  {/* Continuous FULL-mode animated pulse dots flowing OUT from Core -> Phase Hubs */}
                  {animateFlow && br.isCoreSpoke && (
                    <circle r={4.2} fill={br.accent} className="semantic-dot">
                      <animateMotion
                        dur={`${2.6 + (bIdx % 4) * 0.45}s`}
                        repeatCount="indefinite"
                        begin={`${(bIdx * 0.22) % 2}s`}
                        path={br.d}
                      />
                    </circle>
                  )}
                </g>
              ))}
            </g>
          )}

          {layout.edges.map((edge, eIdx) => {
            const srcNode = layout.nodeLookup[edge.from]?.node;
            const dstNode = layout.nodeLookup[edge.to]?.node;
            const isActiveEdge = lineage ? lineage.edgeIds.has(edge.id) : false;
            const fresherMuted =
              fresherOnly &&
              srcNode &&
              dstNode &&
              (!srcNode.fresherEssential || !dstNode.fresherEssential);
            const focusMuted = Boolean((focusMode || selectedNodeId) && lineage && !isActiveEdge);
            const roleMuted =
              roleTrack !== 'all' &&
              (!srcNode ||
                !dstNode ||
                !activeRoleTrack.nodeIds.has(srcNode.id) ||
                !activeRoleTrack.nodeIds.has(dstNode.id));

            const opacity = isActiveEdge
              ? 1
              : focusMuted
                ? 0.08
                : fresherMuted || roleMuted
                  ? 0.14
                  : treeStyle === 'radial'
                    ? edge.isFeedbackLoop
                      ? 0.58
                      : 0.48
                    : edge.isFeedbackLoop
                      ? 0.52
                      : 0.72;

            const stroke = isActiveEdge ? 'var(--edge-active)' : EDGE_COLOR[edge.type];
            const strokeWidth = isActiveEdge ? 2.1 : edge.type === 'flow' ? 1.3 : 1.05;
            const dashArray =
              edge.type === 'gate'
                ? '4 3'
                : edge.type === 'review' || edge.type === 'feedback'
                  ? '6 4'
                  : edge.type === 'escalation'
                    ? '3 3'
                    : undefined;

            // FULL-MODE flow dots work in ALL 3 layouts including Radial!
            const showPulseDot =
              animateFlow &&
              !focusMuted &&
              !fresherMuted &&
              !roleMuted &&
              (isActiveEdge ||
                Boolean(edge.label) ||
                (treeStyle === 'radial' && (edge.isFeedbackLoop || eIdx % 4 === 0)));

            return (
              <g key={edge.id} style={{ opacity, transition: 'opacity 180ms ease' }}>
                <path
                  d={edge.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dashArray}
                  markerEnd={isActiveEdge ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                  className={
                    animateFlow && (isActiveEdge || (!selectedNodeId && (edge.type === 'flow' || treeStyle === 'radial'))) && dashArray
                      ? 'edge-dash-animate'
                      : undefined
                  }
                />

                {showPulseDot && (
                  <circle
                    r={isActiveEdge ? 3.5 : treeStyle === 'radial' ? 3.2 : 2.3}
                    fill={isActiveEdge ? 'var(--edge-active)' : PHASE_MAP[srcNode?.phaseId ?? 'strategy'].accent}
                    className="semantic-dot"
                  >
                    <animateMotion
                      dur={isActiveEdge ? '1.8s' : `${3.2 + (eIdx % 3) * 0.7}s`}
                      begin={`${(eIdx * 0.31) % 3}s`}
                      repeatCount="indefinite"
                      path={edge.d}
                    />
                  </circle>
                )}

                {edge.label && (!focusMuted || isActiveEdge) && (
                  <g transform={`translate(${edge.labelX}, ${edge.labelY})`}>
                    <rect
                      x={-edge.label.length * 3.1 - 5}
                      y={-8}
                      width={edge.label.length * 6.2 + 10}
                      height={14}
                      rx={3}
                      fill="var(--bg-void)"
                      stroke={isActiveEdge ? 'var(--edge-active)' : 'var(--border-subtle)'}
                      strokeWidth={0.8}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="9"
                      fontFamily="Geist Mono, monospace"
                      fill={isActiveEdge ? 'var(--edge-active)' : 'var(--text-secondary)'}
                    >
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Semantic Animated Graph Nodes */}
        {layout.nodes.map((pos) => {
          const accent = PHASE_MAP[pos.node.phaseId].accent;
          const isSelected = selectedNodeId === pos.node.id;
          const inLineage = lineage ? lineage.nodeIds.has(pos.node.id) : false;
          const dimmedByFocus = Boolean((focusMode || selectedNodeId) && lineage && !inLineage);
          const dimmedByFresher = fresherOnly && !pos.node.fresherEssential && !isSelected;
          const dimmedByRole = roleTrack !== 'all' && !activeRoleTrack.nodeIds.has(pos.node.id) && !isSelected;

          return (
            <GraphNode
              key={pos.node.id}
              pos={pos}
              accent={accent}
              selected={isSelected}
              highlighted={Boolean(selectedNodeId && inLineage && !isSelected)}
              dimmed={dimmedByFocus || dimmedByFresher || dimmedByRole}
              learned={learnedSet.has(pos.node.id)}
              sizeVerdict={getSizeVerdict(pos.node, companySize)}
              blastRadius={getBlastRadius(pos.node)}
              showBlastBadge={showBlastBadges}
              onSelect={onSelectNode}
            />
          );
        })}
      </div>

      {/* Bottom Left: Legend */}
      <div
        data-no-pan="true"
        className="pointer-events-auto absolute bottom-3 left-3 z-20 hidden flex-wrap items-center gap-3 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] px-3 py-1.5 text-[10.5px] text-[var(--text-secondary)] backdrop-blur-sm sm:flex"
      >
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full border border-[var(--text-primary)]" aria-hidden="true" />
          Role
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-3 rounded-[2px] border border-[var(--border-strong)]" aria-hidden="true" />
          System
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-full border border-[var(--border-strong)]" aria-hidden="true" />
          Env / Ritual
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rotate-45 border border-[var(--text-primary)]" aria-hidden="true" />
          Gate
        </span>
        {companySize !== 'all' && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--text-primary)]">
            {SIZE_META[companySize].label}: REQ / REC / OPT
          </span>
        )}
        {roleTrack !== 'all' && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--text-primary)]">
            Track: {activeRoleTrack.label}
          </span>
        )}
        {fresherOnly && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cta-bg)] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--cta-text)]">
            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
            Core Only
          </span>
        )}
      </div>

      {/* Bottom Right: Upgraded Drag-Scrubbable Radar Minimap + Controls */}
      <div
        data-no-pan="true"
        className="pointer-events-auto absolute right-3 bottom-3 z-20 flex flex-col items-end gap-2"
      >
        {mapOpen && (
          <div className="hidden overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--hud-bg)] shadow-lg backdrop-blur-sm sm:block">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-2 py-1 text-[9.5px]">
              <span className="flex items-center gap-1 truncate font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                <MapIcon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                {treeStyle}
              </span>
              <span className="font-mono-tabular shrink-0 text-[var(--text-muted)]">
                {layout.nodes.length}
              </span>
            </div>

            <div
              role="application"
              aria-label="Interactive canvas radar minimap: click or drag to jump anywhere"
              onPointerDown={(e) => {
                miniDraggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                panFromMiniPointer(e);
              }}
              onPointerMove={(e) => {
                if (!miniDraggingRef.current) return;
                panFromMiniPointer(e);
              }}
              onPointerUp={(e) => {
                miniDraggingRef.current = false;
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
              }}
              className="relative cursor-crosshair overflow-hidden"
              style={{ width: miniW, height: miniH }}
            >
              {/* Radial guide rings inside minimap */}
              {treeStyle === 'radial' && layout.centerX !== undefined && layout.centerY !== undefined && (
                <>
                  {[560, 960, 1180].map((r) => (
                    <span
                      key={r}
                      aria-hidden="true"
                      className="pointer-events-none absolute rounded-full border border-[var(--border-subtle)]"
                      style={{
                        left: miniOffX + (layout.centerX! - r) * miniScale,
                        top: miniOffY + (layout.centerY! - r) * miniScale,
                        width: r * 2 * miniScale,
                        height: r * 2 * miniScale,
                      }}
                    />
                  ))}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute rounded-full bg-[var(--cta-bg)]"
                    style={{
                      left: miniOffX + layout.centerX * miniScale - 3,
                      top: miniOffY + layout.centerY * miniScale - 3,
                      width: 6,
                      height: 6,
                    }}
                  />
                </>
              )}

              {/* Phase backdrop footprints (Horizontal & Vertical) */}
              {treeStyle !== 'radial' &&
                layout.columns.map((c) => (
                  <span
                    key={c.phase.id}
                    aria-hidden="true"
                    className="semantic-dot pointer-events-none absolute rounded-[1px] opacity-20"
                    style={{
                      left: miniOffX + c.x * miniScale,
                      top: miniOffY + c.y * miniScale,
                      width: Math.max(2, c.width * miniScale),
                      height: Math.max(2, c.height * miniScale),
                      backgroundColor: c.phase.accent,
                    }}
                  />
                ))}

              {/* Real node micro-dots */}
              {layout.nodes.map((n) => {
                const isSel = selectedNodeId === n.node.id;
                const dotSize = isSel ? 5 : 2.6;
                return (
                  <span
                    key={n.node.id}
                    aria-hidden="true"
                    className={`semantic-dot pointer-events-none absolute rounded-full ${isSel ? 'ring-2 ring-[var(--text-primary)]' : ''}`}
                    style={{
                      left: miniOffX + n.cx * miniScale - dotSize / 2,
                      top: miniOffY + n.cy * miniScale - dotSize / 2,
                      width: dotSize,
                      height: dotSize,
                      backgroundColor: isSel ? 'var(--text-primary)' : PHASE_MAP[n.node.phaseId].accent,
                    }}
                  />
                );
              })}

              {/* Viewport Scrub Frame */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute rounded-[2px] border border-[var(--text-primary)] bg-[var(--text-primary)]/12"
                style={{
                  left: Math.max(0, Math.min(miniW - 12, viewRectX)),
                  top: Math.max(0, Math.min(miniH - 10, viewRectY)),
                  width: Math.min(miniW, Math.max(12, viewRectW)),
                  height: Math.min(miniH, Math.max(10, viewRectH)),
                }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-1 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setMapOpen((o) => !o)}
            aria-label={mapOpen ? 'Hide radar map' : 'Show radar map'}
            aria-pressed={mapOpen}
            title="Toggle Radar Map"
            className="hidden h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:flex"
          >
            {mapOpen ? <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> : <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onCycleGridStyle}
            aria-label={`Grid style: ${gridStyle}. Click to switch.`}
            title={`Grid: ${gridStyle}`}
            className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            {gridStyle === 'dots' ? (
              <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => zoomBy(0.82)}
            aria-label="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <span className="font-mono-tabular w-11 text-center text-[11px] text-[var(--text-primary)]">
            {Math.round(camera.scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => zoomBy(1.22)}
            aria-label="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (treeStyle === 'radial') {
                fitBox(380, 380, layout.width - 760, layout.height - 760, 24);
              } else {
                fitBox(0, 0, layout.width, layout.height, 28);
              }
            }}
            aria-label="Fit entire A to Z tree (R)"
            title="Fit All (R)"
            className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute top-3 right-3 z-10 hidden items-center gap-1.5 rounded border border-[var(--border-subtle)] bg-[var(--hud-bg)] px-2 py-1 text-[10px] text-[var(--text-muted)] xl:flex">
        <span>Drag to pan</span>
        <span>·</span>
        <span>Ctrl+Wheel zoom</span>
      </div>
    </div>
  );
});
