import { memo, useCallback, useEffect, useImperativeHandle, forwardRef, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Layers,
  Map as MapIcon,
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Square,
  Crosshair,
  Radio,
  CornerDownRight,
  Spline,
  Download,
  Flame,
  ExternalLink,
} from 'lucide-react';
import {
  PHASES,
  PHASE_MAP,
  NODE_MAP,
  PACKET_TRACES,
  PACKET_TRACE_MAP,
  CASE_STUDY_MAP,
  INFRA_HINTS,
  I18N,
  traceLineage,
  traceFailureBlast,
  getSizeVerdict,
  SIZE_META,
  ROLE_TRACK_MAP,
  getBlastRadius,
} from '../data';
import type { PacketTraceId } from '../data/packetTraces';
import { computeGraphLayout, type GraphLayout } from '../lib/layout';
import { downloadPosterSvg } from '../lib/exportPoster';
import { usePanZoom, type CameraState } from '../hooks/usePanZoom';
import { GraphNode } from './GraphNode';
import { GraphEdgesCanvas, type GraphEdgesCanvasHandle } from './GraphEdgesCanvas';
import { ShipTreeLogo } from './ShipTreeLogo';
import type { CaseStudyId, CompanySize, EdgeStyle, LangMode, PhaseId, RoleTrackId, ThemeMode, TreeStyle } from '../types/production';

export interface PendingCameraAction {
  type: 'node' | 'phase' | 'fitAll';
  id?: string;
  seq: number;
}

export interface GraphCanvasHandle {
  focusPhase: (phaseId: PhaseId) => void;
  focusNode: (nodeId: string) => void;
  fitAll: () => void;
  dismissTransient: () => boolean;
}

interface GraphCanvasProps {
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
  onClearSelection: () => void;
  collapsedPhases: PhaseId[];
  onToggleCollapsePhase: (id: PhaseId) => void;
  onExpandPhase: (id: PhaseId) => void;
  learnedSet: Set<string>;
  fresherOnly: boolean;
  focusMode: boolean;
  showFlowDots: boolean;
  gridStyle: 'dots' | 'lines' | 'none';
  onCycleGridStyle: () => void;
  treeStyle: TreeStyle;
  onSetTreeStyle: (s: TreeStyle) => void;
  edgeStyle: EdgeStyle;
  onToggleEdgeStyle: () => void;
  hopDistance: 1 | 2 | 4;
  onSetHopDistance: (h: 1 | 2 | 4) => void;
  companySize: CompanySize;
  roleTrack: RoleTrackId;
  caseStudy: CaseStudyId;
  showBlastBadges: boolean;
  theme: ThemeMode;
  monoMode: boolean;
  langMode: LangMode;
  embedMode?: boolean;
  failureNodeId: string | null;
  onStopFailure: () => void;
  savedCamerasRef: React.MutableRefObject<Partial<Record<TreeStyle, CameraState>>>;
  pendingAction: PendingCameraAction | null;
  onConsumePendingAction: (seq: number) => void;
}

function computeNodesBounds(layout: GraphLayout): { x: number; y: number; w: number; h: number } {
  if (layout.nodes.length === 0) {
    return { x: 0, y: 0, w: layout.width, h: layout.height };
  }
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const n of layout.nodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + n.width > maxX) maxX = n.x + n.width;
    if (n.y + n.height > maxY) maxY = n.y + n.height;
  }
  for (const c of layout.columns) {
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.x + c.width > maxX) maxX = c.x + c.width;
    if (c.y + c.height > maxY) maxY = c.y + c.height;
  }
  return { x: minX, y: minY, w: Math.max(200, maxX - minX), h: Math.max(200, maxY - minY) };
}

/** Memoized minimap dots so scrubbing the viewport frame never reconciles 126 dots. */
const MinimapDots = memo(function MinimapDots({
  layout,
  miniScale,
  miniOffX,
  miniOffY,
  selectedId,
}: {
  layout: GraphLayout;
  miniScale: number;
  miniOffX: number;
  miniOffY: number;
  selectedId: string | null;
}) {
  return (
    <>
      {layout.style === 'radial' && layout.centerX !== undefined && layout.centerY !== undefined && (
        <>
          {(layout.guideRadii ?? [620, 1200]).map((r) => (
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

      {layout.style !== 'radial' &&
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

      {layout.nodes.map((n) => {
        const isSel = selectedId === n.node.id;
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
    </>
  );
});

export const GraphCanvas = forwardRef<GraphCanvasHandle, GraphCanvasProps>(function GraphCanvas(
  {
    selectedNodeId,
    onSelectNode,
    onClearSelection,
    collapsedPhases,
    onToggleCollapsePhase,
    onExpandPhase,
    learnedSet,
    fresherOnly,
    focusMode,
    showFlowDots,
    gridStyle,
    onCycleGridStyle,
    treeStyle,
    onSetTreeStyle,
    edgeStyle,
    onToggleEdgeStyle,
    hopDistance,
    onSetHopDistance,
    companySize,
    roleTrack,
    caseStudy,
    showBlastBadges,
    theme,
    monoMode,
    langMode,
    embedMode = false,
    failureNodeId,
    onStopFailure,
    savedCamerasRef,
    pendingAction,
    onConsumePendingAction,
  },
  ref
) {
  const activeRoleTrack = ROLE_TRACK_MAP[roleTrack];
  const activeCaseStudy = CASE_STUDY_MAP[caseStudy];
  const t = I18N[langMode];

  const [focusedSector, setFocusedSector] = useState<PhaseId | null>(null);
  const [mapOpen, setMapOpen] = useState(true);
  const miniDraggingRef = useRef(false);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const edgesCanvasRef = useRef<GraphEdgesCanvasHandle | null>(null);
  const miniRectRef = useRef<HTMLSpanElement | null>(null);
  const zoomLabelRef = useRef<HTMLSpanElement | null>(null);
  const miniGeomRef = useRef({ miniW: 204, miniH: 88, miniScale: 1, miniOffX: 0, miniOffY: 0, vpW: 1280, vpH: 800 });
  const [vpSize, setVpSize] = useState({ w: 1280, h: 800 });

  const [packetId, setPacketId] = useState<PacketTraceId | null>(null);
  const [packetIdx, setPacketIdx] = useState(0);
  const [packetPaused, setPacketPaused] = useState(false);

  const [journeyActive, setJourneyActive] = useState(false);
  const [journeyIdx, setJourneyIdx] = useState(0);
  const [journeyPaused, setJourneyPaused] = useState(false);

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

  useEffect(() => {
    if (treeStyle !== 'radial' && focusedSector !== null) {
      setFocusedSector(null);
    }
  }, [treeStyle, focusedSector]);

  const layout = useMemo(
    () =>
      computeGraphLayout(collapsedPhases, treeStyle, {
        edgeStyle,
        focusedSector: treeStyle === 'radial' ? focusedSector : null,
      }),
    [collapsedPhases, treeStyle, edgeStyle, focusedSector]
  );

  const treeStyleRef = useRef(treeStyle);
  treeStyleRef.current = treeStyle;
  const lastFittedStyleRef = useRef<TreeStyle | null>(savedCamerasRef.current[treeStyle] ? treeStyle : null);

  const applyCameraDom = useCallback((cam: CameraState) => {
    if (lastFittedStyleRef.current === treeStyleRef.current) {
      savedCamerasRef.current[treeStyleRef.current] = cam;
    }
    const tx = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale})`;
    const backdrop = backdropRef.current;
    if (backdrop) {
      backdrop.style.transform = tx;
    }
    const world = worldRef.current;
    if (world) {
      world.style.transform = tx;
      world.dataset.lod = cam.scale < 0.42 ? 'far' : 'near';
    }
    edgesCanvasRef.current?.draw(cam);
    const zoomEl = zoomLabelRef.current;
    if (zoomEl) {
      zoomEl.textContent = `${Math.round(cam.scale * 100)}%`;
    }
    const rectEl = miniRectRef.current;
    if (rectEl) {
      const g = miniGeomRef.current;
      const rawX = g.miniOffX + (-cam.x / cam.scale) * g.miniScale;
      const rawY = g.miniOffY + (-cam.y / cam.scale) * g.miniScale;
      const rawW = (g.vpW / cam.scale) * g.miniScale;
      const rawH = (g.vpH / cam.scale) * g.miniScale;
      const x0 = Math.max(0, rawX);
      const y0 = Math.max(0, rawY);
      const x1 = Math.min(g.miniW, rawX + rawW);
      const y1 = Math.min(g.miniH, rawY + rawH);
      rectEl.style.left = `${Math.min(g.miniW - 8, x0)}px`;
      rectEl.style.top = `${Math.min(g.miniH - 8, y0)}px`;
      rectEl.style.width = `${Math.max(8, x1 - x0)}px`;
      rectEl.style.height = `${Math.max(8, y1 - y0)}px`;
    }
  }, [savedCamerasRef]);

  const initialCam = savedCamerasRef.current[treeStyle] ?? { x: 24, y: 12, scale: 0.78 };
  const { camera, cameraRef, isDragging, viewportRef, zoomBy, fitBox, focusPoint, setCamera, consumeDragMoved, handlers } =
    usePanZoom(initialCam, applyCameraDom);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      setVpSize({ w: el.clientWidth || 1280, h: el.clientHeight || 800 });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewportRef]);

  const scaleRef = useRef(camera.scale);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  scaleRef.current = camera.scale;

  // Pause SMIL/CSS flow animations during drag so GPU slides one cached layer at 60fps
  const animateFlow = showFlowDots && !prefersReducedMotion && !isDragging;

  const lineage = useMemo(() => {
    if (!selectedNodeId) return null;
    return traceLineage(selectedNodeId, hopDistance);
  }, [selectedNodeId, hopDistance]);

  const failureBlast = useMemo(() => {
    if (!failureNodeId) return null;
    return traceFailureBlast(failureNodeId, 3);
  }, [failureNodeId]);

  const activePacket = packetId ? PACKET_TRACE_MAP[packetId] : null;
  const activePacketStep = activePacket ? activePacket.steps[packetIdx] : null;
  const packetVisitedIds = useMemo(() => {
    if (!activePacket) return new Set<string>();
    return new Set(activePacket.steps.slice(0, packetIdx + 1).map((s) => s.nodeId));
  }, [activePacket, packetIdx]);

  const fitAllInternal = useCallback(() => {
    const cur = layoutRef.current;
    const b = computeNodesBounds(cur);
    const padTop = 58 / Math.max(0.12, Math.min(1, cur.style === 'radial' ? 0.16 : 0.35));
    if (cur.style === 'radial' || cur.style === 'pyramid') {
      fitBox(b.x, b.y - padTop * 0.45, b.w, b.h + padTop * 0.85, 48);
      return;
    }
    fitBox(b.x, b.y, b.w, b.h, 36);
  }, [fitBox]);

  const fitInitialForStyle = useCallback(() => {
    const cur = layoutRef.current;
    if (treeStyle === 'horizontal') {
      fitBox(20, 12, 1220, 820, 20);
    } else if (treeStyle === 'vertical') {
      fitBox(32, 16, 1290, 920, 20);
    } else if (treeStyle === 'pyramid') {
      const b = computeNodesBounds(cur);
      fitBox(b.x, b.y - 120, b.w, b.h + 240, 44);
    } else {
      const b = computeNodesBounds(cur);
      fitBox(b.x, b.y - 260, b.w, b.h + 500, 44);
    }
  }, [treeStyle, fitBox]);

  const hadPendingOnMountRef = useRef(Boolean(pendingAction));
  useLayoutEffect(() => {
    if (hadPendingOnMountRef.current) {
      hadPendingOnMountRef.current = false;
      lastFittedStyleRef.current = treeStyle;
      return;
    }
    if (lastFittedStyleRef.current === treeStyle) return;
    lastFittedStyleRef.current = treeStyle;
    const saved = savedCamerasRef.current[treeStyle];
    if (saved) {
      setCamera(saved);
      return;
    }
    fitInitialForStyle();
  }, [treeStyle, fitInitialForStyle, savedCamerasRef, setCamera]);

  const focusNodeInternal = useCallback(
    (nodeId: string) => {
      const pos = layoutRef.current.nodeLookup[nodeId];
      if (!pos) return;
      const targetScale = Math.max(scaleRef.current, 0.82);
      const drawerOpenOffset =
        typeof window !== 'undefined' && window.innerWidth >= 640 ? 220 / targetScale : 0;
      focusPoint(pos.cx + drawerOpenOffset, pos.cy, targetScale);
    },
    [focusPoint]
  );

  const focusPhaseInternal = useCallback(
    (phaseId: PhaseId) => {
      const col = layoutRef.current.columns.find((c) => c.phase.id === phaseId);
      if (!col) return;
      if (treeStyle === 'radial' && col.hubX !== undefined && col.hubY !== undefined) {
        focusPoint(col.hubX, col.hubY, focusedSector === phaseId ? 0.68 : 0.72);
        return;
      }
      fitBox(col.x - 16, col.y - 12, Math.max(col.width + 80, 420), Math.min(col.height + 60, 980), 40);
    },
    [treeStyle, focusPoint, fitBox, focusedSector]
  );

  useEffect(() => {
    if (!pendingAction) return;
    if (pendingAction.type === 'fitAll') {
      const id = window.requestAnimationFrame(() => {
        fitAllInternal();
        onConsumePendingAction(pendingAction.seq);
      });
      return () => window.cancelAnimationFrame(id);
    }
    if (pendingAction.type === 'phase' && pendingAction.id) {
      const phaseId = pendingAction.id as PhaseId;
      if (collapsedPhases.includes(phaseId)) return;
      const id = window.requestAnimationFrame(() => {
        focusPhaseInternal(phaseId);
        onConsumePendingAction(pendingAction.seq);
      });
      return () => window.cancelAnimationFrame(id);
    }
    if (pendingAction.type === 'node' && pendingAction.id) {
      const targetNode = NODE_MAP[pendingAction.id];
      if (!targetNode) {
        onConsumePendingAction(pendingAction.seq);
        return;
      }
      if (!layout.nodeLookup[pendingAction.id]) return;
      const id = window.requestAnimationFrame(() => {
        focusNodeInternal(pendingAction.id!);
        onConsumePendingAction(pendingAction.seq);
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [
    pendingAction,
    collapsedPhases,
    layout.nodeLookup,
    fitAllInternal,
    focusPhaseInternal,
    focusNodeInternal,
    onConsumePendingAction,
  ]);

  useEffect(() => {
    if (treeStyle !== 'radial' || !focusedSector) return;
    const id = window.requestAnimationFrame(() => {
      const cur = layoutRef.current;
      const col = cur.columns.find((c) => c.phase.id === focusedSector);
      const sectorNodes = cur.nodes.filter((n) => n.node.phaseId === focusedSector);
      if (sectorNodes.length > 0) {
        let minX = col ? col.x : Number.POSITIVE_INFINITY;
        let minY = col ? col.y : Number.POSITIVE_INFINITY;
        let maxX = col ? col.x + col.width : Number.NEGATIVE_INFINITY;
        let maxY = col ? col.y + col.height : Number.NEGATIVE_INFINITY;
        for (const n of sectorNodes) {
          minX = Math.min(minX, n.x);
          minY = Math.min(minY, n.y);
          maxX = Math.max(maxX, n.x + n.width);
          maxY = Math.max(maxY, n.y + n.height);
        }
        // Extra top clearance so top nodes never tuck under the canvas toolbar or focus chip
        fitBox(minX - 24, minY - 120, maxX - minX + 48, maxY - minY + 180, 48);
      } else if (col && col.hubX !== undefined && col.hubY !== undefined) {
        focusPoint(col.hubX, col.hubY + 140, 0.5);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [focusedSector, treeStyle, fitBox, focusPoint]);

  const activeStepNodeId = activePacketStep?.nodeId ?? null;
  useEffect(() => {
    if (!packetId || !activeStepNodeId) return;
    const meta = NODE_MAP[activeStepNodeId];
    if (meta && collapsedPhases.includes(meta.phaseId)) {
      onExpandPhase(meta.phaseId);
      return;
    }
    const pos = layoutRef.current.nodeLookup[activeStepNodeId];
    if (pos) {
      focusPoint(pos.cx, pos.cy, Math.max(0.68, Math.min(scaleRef.current, 0.92)));
    }
  }, [packetId, activeStepNodeId, collapsedPhases, onExpandPhase, focusPoint]);

  useEffect(() => {
    if (!activePacket || packetPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setPacketIdx((prev) => (prev + 1) % activePacket.steps.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [activePacket, packetPaused, prefersReducedMotion]);

  useEffect(() => {
    if (!journeyActive) return;
    const targetPhase = PHASES[journeyIdx];
    if (!targetPhase) return;
    if (collapsedPhases.includes(targetPhase.id)) {
      onExpandPhase(targetPhase.id);
      return;
    }
    const col = layoutRef.current.columns.find((c) => c.phase.id === targetPhase.id);
    if (!col) return;
    if (treeStyle === 'radial' && col.hubX !== undefined && col.hubY !== undefined) {
      focusPoint(col.hubX, col.hubY, 0.62);
    } else {
      fitBox(col.x - 16, col.y - 12, Math.max(col.width + 80, 420), Math.min(col.height + 60, 980), 40);
    }
  }, [journeyActive, journeyIdx, collapsedPhases, onExpandPhase, treeStyle, focusPoint, fitBox]);

  useEffect(() => {
    if (!journeyActive || journeyPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setJourneyIdx((prev) => {
        if (prev + 1 >= PHASES.length) {
          setJourneyActive(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [journeyActive, journeyPaused, prefersReducedMotion]);

  useImperativeHandle(
    ref,
    () => ({
      focusPhase: focusPhaseInternal,
      focusNode: focusNodeInternal,
      fitAll: fitAllInternal,
      dismissTransient() {
        if (packetId) {
          setPacketId(null);
          return true;
        }
        if (journeyActive) {
          setJourneyActive(false);
          return true;
        }
        if (focusedSector) {
          setFocusedSector(null);
          return true;
        }
        return false;
      },
    }),
    [focusPhaseInternal, focusNodeInternal, fitAllInternal, packetId, journeyActive, focusedSector]
  );

  const bgClass =
    gridStyle === 'dots'
      ? 'canvas-dot-grid'
      : gridStyle === 'lines'
        ? 'canvas-fine-grid'
        : 'bg-[var(--bg-void)]';

  const miniW = treeStyle === 'radial' ? 136 : treeStyle === 'pyramid' ? 176 : 204;
  const miniH = treeStyle === 'radial' ? 136 : treeStyle === 'pyramid' ? 112 : 88;
  const miniScale = Math.min(miniW / layout.width, miniH / layout.height);
  const miniOffX = (miniW - layout.width * miniScale) / 2;
  const miniOffY = (miniH - layout.height * miniScale) / 2;

  const vpW = vpSize.w;
  const vpH = vpSize.h;
  miniGeomRef.current = { miniW, miniH, miniScale, miniOffX, miniOffY, vpW, vpH };
  const hudBlur = isDragging ? '' : 'backdrop-blur-sm';

  const visibleNodes = useMemo(() => {
    const pad = 260;
    const minX = -camera.x / camera.scale - pad;
    const maxX = (-camera.x + vpW) / camera.scale + pad;
    const minY = -camera.y / camera.scale - pad;
    const maxY = (-camera.y + vpH) / camera.scale + pad;
    return layout.nodes.filter((pos) => {
      if (pos.node.id === selectedNodeId || pos.node.id === activePacketStep?.nodeId) return true;
      return (
        pos.x + pos.width >= minX &&
        pos.x <= maxX &&
        pos.y + pos.height >= minY &&
        pos.y <= maxY
      );
    });
  }, [layout.nodes, camera.x, camera.y, camera.scale, vpW, vpH, selectedNodeId, activePacketStep]);

  const rawRectX = miniOffX + (-camera.x / camera.scale) * miniScale;
  const rawRectY = miniOffY + (-camera.y / camera.scale) * miniScale;
  const rawRectW = (vpW / camera.scale) * miniScale;
  const rawRectH = (vpH / camera.scale) * miniScale;
  const clipX0 = Math.max(0, rawRectX);
  const clipY0 = Math.max(0, rawRectY);
  const clipX1 = Math.min(miniW, rawRectX + rawRectW);
  const clipY1 = Math.min(miniH, rawRectY + rawRectH);
  const miniRectX = Math.min(miniW - 8, clipX0);
  const miniRectY = Math.min(miniH - 8, clipY0);
  const miniRectW = Math.max(8, clipX1 - clipX0);
  const miniRectH = Math.max(8, clipY1 - clipY0);

  const panFromMiniPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = (e.clientX - rect.left - miniOffX) / miniScale;
    const wy = (e.clientY - rect.top - miniOffY) / miniScale;
    focusPoint(wx, wy, camera.scale);
  };

  const endMiniDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    miniDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const startPacket = (id: PacketTraceId) => {
    setJourneyActive(false);
    if (packetId === id) {
      setPacketId(null);
      return;
    }
    setPacketId(id);
    setPacketIdx(0);
    setPacketPaused(false);
  };

  const toggleJourney = () => {
    setPacketId(null);
    if (journeyActive) {
      setJourneyActive(false);
    } else {
      setJourneyIdx(0);
      setJourneyPaused(false);
      setJourneyActive(true);
    }
  };

  const jumpPreset = (preset: 'all' | 'start' | 'git' | 'cicd' | 'prod' | 'loop' | 'ai') => {
    if (preset === 'all') {
      fitAllInternal();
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

  const packetTrailPath = useMemo(() => {
    if (!activePacket) return '';
    const coords = activePacket.steps
      .slice(0, packetIdx + 1)
      .map((s) => layout.nodeLookup[s.nodeId])
      .filter(Boolean);
    if (coords.length < 2) return '';
    return coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx} ${p.cy}`).join(' ');
  }, [activePacket, packetIdx, layout.nodeLookup]);

  const activePacketPos = activePacketStep ? layout.nodeLookup[activePacketStep.nodeId] : null;
  const activeJourneyPhase = journeyActive ? PHASES[journeyIdx] : null;
  const minimapSelectedId = activePacketStep?.nodeId ?? selectedNodeId;

  return (
    <div
      ref={viewportRef}
      role="application"
      {...handlers}
      onClick={(e) => {
        if (consumeDragMoved()) return;
        const target = e.target as HTMLElement;
        if (target.closest('button, a, input, select, [data-no-pan="true"]')) return;
        if (selectedNodeId) onClearSelection();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Delete' && selectedNodeId) {
          onClearSelection();
          return;
        }
        // Spatial Arrow-Key Navigation: jump to visually nearest node in that direction
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          const t = e.target as HTMLElement | null;
          if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) {
            return;
          }
          e.preventDefault();
          if (!selectedNodeId) {
            const first = layout.nodes[0];
            if (first) {
              onSelectNode(first.node.id);
              focusNodeInternal(first.node.id);
            }
            return;
          }
          const cur = layout.nodeLookup[selectedNodeId];
          if (!cur) return;
          let bestId: string | null = null;
          let bestScore = Number.POSITIVE_INFINITY;
          for (const candidate of layout.nodes) {
            if (candidate.node.id === cur.node.id) continue;
            const dx = candidate.cx - cur.cx;
            const dy = candidate.cy - cur.cy;
            const inDir =
              (e.key === 'ArrowRight' && dx > 20) ||
              (e.key === 'ArrowLeft' && dx < -20) ||
              (e.key === 'ArrowDown' && dy > 20) ||
              (e.key === 'ArrowUp' && dy < -20);
            if (!inDir) continue;
            const primary = e.key === 'ArrowRight' || e.key === 'ArrowLeft' ? Math.abs(dx) : Math.abs(dy);
            const perp = e.key === 'ArrowRight' || e.key === 'ArrowLeft' ? Math.abs(dy) : Math.abs(dx);
            const score = primary + perp * 2.2;
            if (score < bestScore) {
              bestScore = score;
              bestId = candidate.node.id;
            }
          }
          if (bestId) {
            onSelectNode(bestId);
            focusNodeInternal(bestId);
          }
        }
      }}
      aria-label="Interactive A to Z production tree canvas"
      className={`relative h-full w-full overflow-hidden select-none ${bgClass} ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Top-left toolbar */}
      <div
        data-no-pan="true"
        className={`pointer-events-auto absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 transition-all ${
          selectedNodeId ? 'right-3 sm:right-auto sm:max-w-[calc(100%-464px)]' : 'right-3 xl:right-48'
        }`}
      >
        <div
          role="group"
          aria-label="Tree layout style"
          className={`flex items-center gap-0.5 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-0.5 ${hudBlur}`}
        >
          {(
            [
              ['horizontal', 'Pipeline', Columns3],
              ['vertical', 'Cascade', Rows3],
              ['radial', 'Radial', Orbit],
              ['pyramid', 'Pyramid', Layers],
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

        <button
          type="button"
          onClick={onToggleEdgeStyle}
          aria-pressed={edgeStyle === 'orthogonal'}
          title="Switch edge routing between smooth Bezier curves and 90-degree schematic lines"
          className={`flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] font-medium backdrop-blur-sm transition-colors ${
            edgeStyle === 'orthogonal'
              ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
              : 'border-[var(--border-grid)] bg-[var(--hud-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {edgeStyle === 'orthogonal' ? (
            <CornerDownRight className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Spline className="h-3 w-3" aria-hidden="true" />
          )}
          <span>{edgeStyle === 'orthogonal' ? '90°' : 'Curve'}</span>
        </button>

        {(focusMode || selectedNodeId) && (
          <div
            role="group"
            aria-label="Lineage hop distance"
            className="flex items-center gap-0.5 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-0.5 text-[10px] backdrop-blur-sm"
          >
            <span className="px-1.5 font-mono text-[9.5px] text-[var(--text-muted)]">Hops</span>
            {([1, 2, 4] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => onSetHopDistance(h)}
                aria-pressed={hopDistance === h}
                className={`font-mono-tabular rounded px-1.5 py-0.5 font-semibold transition-colors ${
                  hopDistance === h
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {h === 4 ? 'All' : h}
              </button>
            ))}
          </div>
        )}

        <div
          role="group"
          aria-label="Packet trace simulator"
          className="hidden items-center gap-0.5 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-0.5 backdrop-blur-sm md:flex"
        >
          <span className="flex items-center gap-1 px-1.5 font-mono text-[9.5px] text-[var(--text-muted)]">
            <Radio className="h-2.5 w-2.5" aria-hidden="true" />
            Trace
          </span>
          {PACKET_TRACES.map((trace) => {
            const active = packetId === trace.id;
            return (
              <button
                key={trace.id}
                type="button"
                onClick={() => startPacket(trace.id)}
                aria-pressed={active}
                title={trace.description}
                className={`flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="semantic-dot h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: active ? 'var(--cta-text)' : trace.accent }}
                  aria-hidden="true"
                />
                {trace.shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={toggleJourney}
          aria-pressed={journeyActive}
          className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10.5px] font-medium backdrop-blur-sm transition-colors ${
            journeyActive
              ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
              : 'border-[var(--border-grid)] bg-[var(--hud-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {journeyActive ? <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" /> : <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />}
          <span>{journeyActive ? 'Stop' : 'Journey'}</span>
        </button>

        <button
          type="button"
          onClick={() => downloadPosterSvg(layout, theme)}
          title={`Export current ${treeStyle} layout as print-ready A0 vector SVG`}
          className="hidden items-center gap-1 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] px-2 py-1 font-mono text-[10px] font-medium text-[var(--text-secondary)] backdrop-blur-sm transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] lg:flex"
        >
          <Download className="h-3 w-3" aria-hidden="true" />
          <span>{t.exportPoster}</span>
        </button>

        {treeStyle === 'radial' && focusedSector && (
          <button
            type="button"
            onClick={() => setFocusedSector(null)}
            className="flex items-center gap-1 rounded-md border border-[var(--cta-bg)] bg-[var(--cta-bg)] px-2 py-1 font-mono text-[10px] font-semibold text-[var(--cta-text)]"
          >
            <Crosshair className="h-3 w-3" aria-hidden="true" />
            <span>{PHASE_MAP[focusedSector].shortTitle} Focus ×</span>
          </button>
        )}

        <div className="hidden flex-wrap items-center gap-1 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-1 backdrop-blur-sm 2xl:flex">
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
              className={`font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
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

      {/* Embed mode back-to-full pill */}
      {embedMode && (
        <a
          href={typeof window !== 'undefined' ? window.location.pathname : '/'}
          target="_blank"
          rel="noreferrer"
          data-no-pan="true"
          className="pointer-events-auto absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-grid)] bg-[var(--hud-bg)] px-3 py-1 font-mono text-[10.5px] font-semibold text-[var(--text-primary)] hover:border-[var(--text-primary)]"
        >
          Open Full ShipTree
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      )}

      {/* Layer 0: Column backdrops & pyramid tier bands (strictly BELOW the 2D canvas edges) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        style={{
          width: layout.width,
          height: layout.height,
          transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
        className="pointer-events-none absolute top-0 left-0 z-0"
      >
        {treeStyle === 'pyramid' &&
          layout.tierBands?.map((band) => (
            <div
              key={band.label}
              style={{ top: band.y, left: 0, width: layout.width }}
              className="pointer-events-none absolute flex items-center justify-center"
            >
              <span className="rounded-full border border-[var(--border-grid)] bg-[var(--bg-panel)] px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                {band.label}
              </span>
            </div>
          ))}

        {treeStyle !== 'radial' &&
          layout.columns.map((col) => (
            <div
              key={`${treeStyle}-bg-${col.phase.id}`}
              style={{
                left: 0,
                top: 0,
                width: col.width,
                height: col.height,
                transform: `translate3d(${col.x}px, ${col.y}px, 0)`,
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), width 240ms ease, height 240ms ease',
              }}
              className="pointer-events-none absolute rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-column)]"
            />
          ))}
      </div>

      {/* Layer 1: Viewport-sized DPR-scaled 2D <canvas> edges, arrowheads & flow pulses */}
      <GraphEdgesCanvas
        ref={edgesCanvasRef}
        layout={layout}
        cameraRef={cameraRef}
        viewportSize={vpSize}
        theme={theme}
        monoMode={monoMode}
        animateFlow={animateFlow}
        selectedNodeId={selectedNodeId}
        focusMode={focusMode}
        fresherOnly={fresherOnly}
        lineage={lineage}
        roleTrack={roleTrack}
        caseStudy={caseStudy}
        focusedSector={focusedSector}
        activePacket={activePacket}
        packetTrailPath={packetTrailPath}
        failureNodeIds={failureBlast?.nodeIds ?? null}
        failureEdgeIds={failureBlast?.edgeIds ?? null}
      />

      {/* Layer 2: GPU-accelerated world container for interactive headers & nodes (strictly ABOVE edges) */}
      <div
        ref={worldRef}
        data-lod={camera.scale < 0.42 ? 'far' : 'near'}
        style={{
          width: layout.width,
          height: layout.height,
          transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
        className="canvas-world pointer-events-none absolute top-0 left-0 z-[2]"
      >

        {layout.columns.map((col) => {
          const { phase, collapsed } = col;

          if (treeStyle === 'radial') {
            const isSectorFocused = focusedSector === phase.id;
            const otherFocused = Boolean(focusedSector && !isSectorFocused);
            return (
              <div
                key={`${treeStyle}-${phase.id}`}
                data-no-pan="true"
                style={{
                  left: 0,
                  top: 0,
                  width: col.width,
                  height: col.height,
                  transform: `translate3d(${col.x}px, ${col.y}px, 0) scale(${isSectorFocused ? 1.06 : collapsed ? 0.94 : 1})`,
                  opacity: otherFocused ? 0.65 : 1,
                  transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
                }}
                className={`pointer-events-auto absolute flex items-center gap-1 rounded-full border pl-2.5 pr-1.5 ${
                  isSectorFocused
                    ? 'border-[var(--cta-bg)] bg-[var(--bg-node-active)] shadow-[0_0_0_1px_var(--cta-bg)]'
                    : collapsed
                      ? 'border-dashed border-[var(--border-strong)] bg-[var(--bg-panel)] opacity-75'
                      : 'border-[var(--border-grid)] bg-[var(--bg-column-head)] hover:border-[var(--text-primary)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleCollapsePhase(phase.id)}
                  title="Collapse or expand this phase"
                  className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left"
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
                </button>
                <button
                  type="button"
                  onClick={() => setFocusedSector((cur) => (cur === phase.id ? null : phase.id))}
                  aria-label={`${isSectorFocused ? 'Unfocus' : 'Focus'} ${phase.title} radial sector`}
                  aria-pressed={isSectorFocused}
                  title="Expand radial sector arc"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSectorFocused
                      ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          }

          return (
            <section
              key={`${treeStyle}-${phase.id}`}
              aria-label={`Phase ${phase.index}: ${phase.title}`}
              style={{
                left: 0,
                top: 0,
                width: col.width,
                height: col.height,
                transform: `translate3d(${col.x}px, ${col.y}px, 0)`,
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), width 240ms ease, height 240ms ease',
              }}
              className="pointer-events-none absolute rounded-lg"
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
            </section>
          );
        })}

        {treeStyle === 'radial' && layout.centerX !== undefined && layout.centerY !== undefined && (
          <button
            type="button"
            data-no-pan="true"
            onClick={() => {
              setFocusedSector(null);
              fitAllInternal();
            }}
            style={{
              left: layout.centerX - 118,
              top: layout.centerY - 118,
              width: 236,
              height: 236,
            }}
            aria-label="ShipTree Core: click to reset and fit radial tree"
            className="pointer-events-auto absolute flex flex-col items-center justify-center rounded-full border-2 border-[var(--cta-bg)] bg-[var(--bg-node)] text-center transition-transform hover:scale-105 active:scale-95"
          >
            {animateFlow && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 animate-ping rounded-full border border-[var(--text-primary)] opacity-20 motion-reduce:hidden"
                style={{ animationDuration: '3.6s' }}
              />
            )}
            <ShipTreeLogo className="h-11 w-11 text-[var(--text-primary)]" />
            <div className="mt-2 text-[18px] font-bold tracking-tight text-[var(--text-primary)]">
              ShipTree Core
            </div>
            <div className="font-mono-tabular mt-0.5 text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
              {focusedSector ? `Focused: ${PHASE_MAP[focusedSector].shortTitle}` : '12 Phases · 126 Nodes'}
            </div>
          </button>
        )}

        {activePacket && activePacketPos && (
          <motion.div
            initial={false}
            animate={{ x: activePacketPos.cx - 14, y: activePacketPos.cy - 14 }}
            transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 200, damping: 24 }}
            aria-hidden="true"
            style={{
              backgroundColor: activePacket.accent,
              boxShadow: `0 0 0 6px var(--halo-ring), 0 0 24px ${activePacket.accent}`,
            }}
            className="semantic-dot pointer-events-none absolute top-0 left-0 z-30 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--bg-void)] font-mono text-[10px] font-bold text-[#000000]"
          >
            {packetIdx + 1}
          </motion.div>
        )}

        {visibleNodes.map((pos) => {
          const accent = PHASE_MAP[pos.node.phaseId].accent;
          const isSelected = selectedNodeId === pos.node.id || activePacketStep?.nodeId === pos.node.id;
          const inLineage = lineage ? lineage.nodeIds.has(pos.node.id) : false;
          const dimmedByFocus = Boolean((focusMode || selectedNodeId) && lineage && !inLineage);
          const dimmedByFresher = fresherOnly && !pos.node.fresherEssential && !isSelected;
          const dimmedByRole = roleTrack !== 'all' && !activeRoleTrack.nodeIds.has(pos.node.id) && !isSelected;
          const dimmedByCase = caseStudy !== 'none' && !activeCaseStudy.nodeIds.has(pos.node.id) && !isSelected;
          const dimmedByPacket = Boolean(activePacket && !packetVisitedIds.has(pos.node.id));
          const dimmedByFailure = Boolean(failureBlast && !failureBlast.nodeIds.has(pos.node.id));
          const isFailureHit = Boolean(failureBlast?.nodeIds.has(pos.node.id) && !isSelected);
          const dimmedBySector = Boolean(
            focusedSector && treeStyle === 'radial' && pos.node.phaseId !== focusedSector && !isSelected
          );

          return (
            <GraphNode
              key={`${treeStyle}-${pos.node.id}`}
              pos={pos}
              accent={isFailureHit ? '#ef4444' : accent}
              selected={isSelected}
              highlighted={Boolean(
                isFailureHit ||
                  (selectedNodeId && inLineage && !isSelected) ||
                  (activePacket && packetVisitedIds.has(pos.node.id) && !isSelected)
              )}
              dimmed={dimmedByFocus || dimmedByFresher || dimmedByRole || dimmedByCase || dimmedByPacket || dimmedByFailure || dimmedBySector}
              learned={learnedSet.has(pos.node.id)}
              sizeVerdict={getSizeVerdict(pos.node, companySize)}
              blastRadius={getBlastRadius(pos.node)}
              showBlastBadge={showBlastBadges}
              infraHint={INFRA_HINTS[pos.node.id]}
              onSelect={onSelectNode}
            />
          );
        })}
      </div>

      {/* Chaos Failure Blast Banner */}
      <AnimatePresence>
        {failureNodeId && failureBlast && (
          <motion.div
            key="failure-hud"
            data-no-pan="true"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className={`pointer-events-auto absolute left-3 z-30 flex items-center gap-3 rounded-xl border border-[var(--status-err-border)] bg-[var(--status-err-bg)] px-3.5 py-2 text-[12px] text-[var(--status-err-text)] semantic-dot ${
              activePacket || activeJourneyPhase ? 'bottom-32 sm:bottom-24' : 'bottom-14 sm:bottom-3'
            } ${selectedNodeId ? 'right-3 sm:right-[456px]' : 'right-3 sm:right-[230px]'}`}
          >
            <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate font-medium">
              Failure simulation: <strong>{NODE_MAP[failureNodeId]?.title}</strong> impacts{' '}
              <strong>{Math.max(0, failureBlast.nodeIds.size - 1)}</strong> downstream node{failureBlast.nodeIds.size - 1 === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={onStopFailure}
              className="ml-auto shrink-0 rounded border border-[var(--status-err-border)] bg-[var(--bg-void)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--status-err-text)]"
            >
              Stop
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Packet / Journey Caption Pill */}
      <AnimatePresence>
        {activePacket && activePacketStep && (
          <motion.div
            key="packet-hud"
            data-no-pan="true"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className={`pointer-events-auto absolute bottom-14 left-3 z-30 flex max-w-[520px] items-center gap-3 rounded-xl border border-[var(--border-grid)] bg-[var(--hud-bg)] p-2.5 shadow-2xl backdrop-blur-md sm:bottom-3 ${
              selectedNodeId ? 'right-3 sm:right-[456px]' : 'right-3 sm:right-[230px]'
            }`}
          >
            <span
              className="semantic-dot flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold text-[#000000]"
              style={{ backgroundColor: activePacket.accent }}
            >
              {packetIdx + 1}/{activePacket.steps.length}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {activePacket.label}
                </span>
                <span className="truncate text-[12px] font-semibold text-[var(--text-primary)]">
                  {NODE_MAP[activePacketStep.nodeId]?.title}
                </span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--text-body)]">
                {activePacketStep.caption}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setPacketIdx((i) => (i - 1 + activePacket.steps.length) % activePacket.steps.length)}
                aria-label="Previous packet step"
                className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPacketPaused((p) => !p)}
                aria-label={packetPaused ? 'Resume packet trace' : 'Pause packet trace'}
                className="flex h-7 w-7 items-center justify-center rounded bg-[var(--cta-bg)] text-[var(--cta-text)]"
              >
                {packetPaused ? <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => setPacketIdx((i) => (i + 1) % activePacket.steps.length)}
                aria-label="Next packet step"
                className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPacketId(null)}
                aria-label="Stop packet trace"
                className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}

        {activeJourneyPhase && (
          <motion.div
            key="journey-hud"
            data-no-pan="true"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className={`pointer-events-auto absolute bottom-14 left-3 z-30 flex max-w-[520px] items-center gap-3 rounded-xl border border-[var(--border-grid)] bg-[var(--hud-bg)] p-2.5 shadow-2xl backdrop-blur-md sm:bottom-3 ${
              selectedNodeId ? 'right-3 sm:right-[456px]' : 'right-3 sm:right-[230px]'
            }`}
          >
            <span
              className="semantic-dot flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold text-[#000000]"
              style={{ backgroundColor: activeJourneyPhase.accent }}
            >
              {activeJourneyPhase.index}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                Phase {activeJourneyPhase.index}: {activeJourneyPhase.title}
              </div>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--text-body)]">
                {activeJourneyPhase.fresherTip}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setJourneyIdx((i) => Math.max(0, i - 1))}
                aria-label="Previous phase"
                className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setJourneyPaused((p) => !p)}
                aria-label={journeyPaused ? 'Resume journey' : 'Pause journey'}
                className="flex h-7 w-7 items-center justify-center rounded bg-[var(--cta-bg)] text-[var(--cta-text)]"
              >
                {journeyPaused ? <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => setJourneyIdx((i) => (i + 1) % PHASES.length)}
                aria-label="Next phase"
                className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setJourneyActive(false)}
                aria-label="Stop journey"
                className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Left: Legend */}
      {!activePacket && !activeJourneyPhase && !(failureNodeId && failureBlast) && (
        <div
          data-no-pan="true"
          className={`pointer-events-auto absolute bottom-3 left-3 z-20 hidden max-w-[calc(100%-250px)] flex-wrap items-center gap-3 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] px-3 py-1.5 text-[10.5px] text-[var(--text-secondary)] lg:flex ${hudBlur}`}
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
          {caseStudy !== 'none' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--text-primary)]">
              Case: {activeCaseStudy.label}
            </span>
          )}
          {fresherOnly && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cta-bg)] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--cta-text)]">
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
              Core Only
            </span>
          )}
        </div>
      )}

      {/* Bottom Right: Drag-Scrubbable Radar Minimap + Controls */}
      <div
        data-no-pan="true"
        className="pointer-events-auto absolute right-3 bottom-3 z-20 flex flex-col items-end gap-2"
      >
        {mapOpen && (
          <div className={`hidden overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--hud-bg)] shadow-lg sm:block ${hudBlur}`}>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-2 py-1 text-[9.5px]">
              <span className="flex items-center gap-1 truncate font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                <MapIcon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                {treeStyle}
              </span>
              <span className="font-mono-tabular shrink-0 text-[var(--text-muted)]">
                {visibleNodes.length < layout.nodes.length
                  ? `${visibleNodes.length}/${layout.nodes.length}`
                  : layout.nodes.length}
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
              onPointerUp={endMiniDrag}
              onPointerCancel={endMiniDrag}
              className="relative cursor-crosshair overflow-hidden"
              style={{ width: miniW, height: miniH }}
            >
              <MinimapDots
                layout={layout}
                miniScale={miniScale}
                miniOffX={miniOffX}
                miniOffY={miniOffY}
                selectedId={minimapSelectedId}
              />

              <span
                ref={miniRectRef}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-[2px] border border-[var(--text-primary)] bg-[var(--text-primary)]/12"
                style={{
                  left: miniRectX,
                  top: miniRectY,
                  width: miniRectW,
                  height: miniRectH,
                }}
              />
            </div>
          </div>
        )}

        <div className={`flex items-center gap-1 rounded-md border border-[var(--border-grid)] bg-[var(--hud-bg)] p-1 ${hudBlur}`}>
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

          <span ref={zoomLabelRef} className="font-mono-tabular w-11 text-center text-[11px] text-[var(--text-primary)]">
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
            onClick={fitAllInternal}
            aria-label="Fit entire A to Z tree (R)"
            title="Fit All (R)"
            className="flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute top-3 right-3 z-10 hidden items-center gap-1.5 rounded border border-[var(--border-subtle)] bg-[var(--hud-bg)] px-2 py-1 text-[10px] text-[var(--text-muted)] xl:flex">
        <span>J/K node</span>
        <span>·</span>
        <span>H/L phase</span>
      </div>
    </div>
  );
});
