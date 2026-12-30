import { useCallback, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { CASE_STUDY_MAP, ROLE_TRACK_MAP } from '../data';
import type { PacketTrace } from '../data/packetTraces';
import type { GraphLayout } from '../lib/layout';
import type { CameraState } from '../hooks/usePanZoom';
import type { CaseStudyId, EdgeType, PhaseId, RoleTrackId, ThemeMode } from '../types/production';

export interface GraphEdgesCanvasHandle {
  draw: (cam: CameraState) => void;
}

interface GraphEdgesCanvasProps {
  layout: GraphLayout;
  cameraRef: React.MutableRefObject<CameraState>;
  viewportSize: { w: number; h: number };
  theme: ThemeMode;
  monoMode: boolean;
  animateFlow: boolean;
  selectedNodeId: string | null;
  focusMode: boolean;
  fresherOnly: boolean;
  lineage: { nodeIds: Set<string>; edgeIds: Set<string> } | null;
  roleTrack: RoleTrackId;
  caseStudy: CaseStudyId;
  focusedSector: PhaseId | null;
  activePacket: PacketTrace | null;
  packetTrailPath: string;
  failureNodeIds: Set<string> | null;
  failureEdgeIds: Set<string> | null;
}

interface CachedColors {
  bg: string;
  grid: string;
  strong: string;
  edgeFlow: string;
  edgeGate: string;
  edgeMuted: string;
  edgeActive: string;
  arrowMuted: string;
  borderSubtle: string;
  textSecondary: string;
}

function readThemeColors(theme: ThemeMode): CachedColors {
  const cs = getComputedStyle(document.documentElement);
  const g = (v: string, fb: string) => cs.getPropertyValue(v).trim() || fb;
  const light = theme === 'light';
  return {
    bg: g('--bg-void', light ? '#ffffff' : '#000000'),
    grid: g('--border-grid', light ? '#d4d4d8' : '#333333'),
    strong: g('--border-strong', light ? '#71717a' : '#52525b'),
    edgeFlow: g('--edge-flow', light ? '#a1a1aa' : '#4b4b52'),
    edgeGate: g('--edge-gate', light ? '#52525b' : '#8e8e98'),
    edgeMuted: g('--edge-muted', light ? '#d4d4d8' : '#3f3f46'),
    edgeActive: g('--edge-active', light ? '#09090b' : '#ffffff'),
    arrowMuted: g('--arrow-muted', light ? '#a1a1aa' : '#52525b'),
    borderSubtle: g('--border-subtle', light ? '#e4e4e7' : '#1f1f1f'),
    textSecondary: g('--text-secondary', light ? '#52525b' : '#a1a1aa'),
  };
}

function edgeColor(type: EdgeType, c: CachedColors): string {
  if (type === 'escalation') return '#ef4444';
  if (type === 'gate') return c.edgeGate;
  if (type === 'review' || type === 'data') return c.edgeMuted;
  return c.edgeFlow;
}

/**
 * Viewport-sized DPR-scaled 2D <canvas> renderer for all guide rings, radial
 * branches, directed edges, arrowheads, labels, packet/failure trails, and
 * animated flow pulses. Keeps memory flat even on 5200x5200 radial worlds.
 */
export const GraphEdgesCanvas = forwardRef<GraphEdgesCanvasHandle, GraphEdgesCanvasProps>(
  function GraphEdgesCanvas(props, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const propsRef = useRef(props);
    propsRef.current = props;

    const pathCacheRef = useRef<{
      layout: GraphLayout | null;
      edgePaths: Map<string, Path2D>;
      branchPaths: Map<string, Path2D>;
      activeFan: Path2D | null;
      dimFan: Path2D | null;
      focusedSector: PhaseId | null;
      packetTrailStr: string;
      packetTrailPath: Path2D | null;
      colors: CachedColors | null;
      themeKey: string;
    }>({
      layout: null,
      edgePaths: new Map(),
      branchPaths: new Map(),
      activeFan: null,
      dimFan: null,
      focusedSector: null,
      packetTrailStr: '',
      packetTrailPath: null,
      colors: null,
      themeKey: '',
    });

    const drawFrame = useCallback((cam: CameraState, timeMs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const p = propsRef.current;
      const { w, h } = p.viewportSize;
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const cache = pathCacheRef.current;
      if (cache.layout !== p.layout) {
        cache.layout = p.layout;
        cache.edgePaths = new Map();
        cache.branchPaths = new Map();
        for (const e of p.layout.edges) cache.edgePaths.set(e.id, new Path2D(e.d));
        for (const br of p.layout.branches) {
          if (br.isCoreSpoke) cache.branchPaths.set(br.id, new Path2D(br.d));
        }
        cache.focusedSector = null;
        cache.activeFan = null;
        cache.dimFan = null;
      }

      if (p.layout.style === 'radial' && (cache.focusedSector !== p.focusedSector || (!cache.activeFan && !cache.dimFan))) {
        const activeParts: string[] = [];
        const dimParts: string[] = [];
        for (const br of p.layout.branches) {
          if (br.isCoreSpoke) continue;
          if (p.focusedSector && br.phaseId !== p.focusedSector) dimParts.push(br.d);
          else activeParts.push(br.d);
        }
        cache.activeFan = activeParts.length > 0 ? new Path2D(activeParts.join(' ')) : null;
        cache.dimFan = dimParts.length > 0 ? new Path2D(dimParts.join(' ')) : null;
        cache.focusedSector = p.focusedSector;
      }

      if (cache.packetTrailStr !== p.packetTrailPath) {
        cache.packetTrailStr = p.packetTrailPath;
        cache.packetTrailPath = p.packetTrailPath ? new Path2D(p.packetTrailPath) : null;
      }

      const themeKey = `${p.theme}:${p.monoMode}`;
      if (!cache.colors || cache.themeKey !== themeKey) {
        cache.colors = readThemeColors(p.theme);
        cache.themeKey = themeKey;
      }
      const colors = cache.colors;
      const isRadial = p.layout.style === 'radial';
      const activeRole = ROLE_TRACK_MAP[p.roleTrack];
      const activeCase = CASE_STUDY_MAP[p.caseStudy];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cam.x, cam.y);
      ctx.scale(cam.scale, cam.scale);

      // 1. Radial orbital rings + compound fan branches + 12 core spokes
      if (isRadial && p.layout.centerX !== undefined && p.layout.centerY !== undefined) {
        const radii = p.layout.guideRadii ?? [620, 1020];
        radii.forEach((r, idx) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.layout.centerX!, p.layout.centerY!, r, 0, Math.PI * 2);
          ctx.strokeStyle = colors.grid;
          ctx.lineWidth = idx === 0 ? 1.8 : 1;
          ctx.setLineDash(idx === 0 ? [8, 6] : [4, 10]);
          ctx.globalAlpha = idx === 0 ? 0.65 : 0.25;
          ctx.stroke();
          ctx.restore();
        });

        if (cache.dimFan) {
          ctx.save();
          ctx.strokeStyle = colors.strong;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.08;
          ctx.stroke(cache.dimFan);
          ctx.restore();
        }
        if (cache.activeFan) {
          ctx.save();
          ctx.strokeStyle = colors.strong;
          ctx.lineWidth = 1.1;
          ctx.globalAlpha = 0.24;
          ctx.stroke(cache.activeFan);
          ctx.restore();
        }

        const coreSpokes = p.layout.branches.filter((b) => b.isCoreSpoke);
        coreSpokes.forEach((br, idx) => {
          const path = cache.branchPaths.get(br.id);
          if (!path) return;
          const dimBranch = Boolean(p.focusedSector && br.phaseId !== p.focusedSector);
          ctx.save();
          ctx.strokeStyle = p.monoMode ? colors.strong : br.accent;
          ctx.lineWidth = p.focusedSector === br.phaseId ? 3 : 2.2;
          ctx.globalAlpha = dimBranch ? 0.14 : 0.72;
          ctx.stroke(path);
          ctx.restore();

          // Smooth rAF flow pulse along core spoke (zero SMIL!)
          if (p.animateFlow && !p.selectedNodeId && !p.activePacket && !p.failureEdgeIds && !dimBranch) {
            const match = br.d.match(/M\s+([-\d.]+)\s+([-\d.]+)\s+Q\s+([-\d.]+)\s+([-\d.]+),\s+([-\d.]+)\s+([-\d.]+)/);
            if (match) {
              const [, sx, sy, cx, cy, ex, ey] = match.map(Number);
              const t = ((timeMs / (2800 + (idx % 4) * 450)) + idx * 0.17) % 1;
              const u = 1 - t;
              const px = u * u * sx + 2 * u * t * cx + t * t * ex;
              const py = u * u * sy + 2 * u * t * cy + t * t * ey;
              ctx.save();
              ctx.fillStyle = p.monoMode ? colors.edgeActive : br.accent;
              ctx.beginPath();
              ctx.arc(px, py, 4.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        });
      }

      // 2. Directed edges
      const showLabels = cam.scale >= 0.48;
      let pulseDrawn = 0;

      for (const edge of p.layout.edges) {
        const path = cache.edgePaths.get(edge.id);
        if (!path) continue;
        const srcPos = p.layout.nodeLookup[edge.from];
        const dstPos = p.layout.nodeLookup[edge.to];
        const srcNode = srcPos?.node;
        const dstNode = dstPos?.node;

        const isFailureEdge = p.failureEdgeIds ? p.failureEdgeIds.has(edge.id) : false;
        const isActiveEdge = p.lineage ? p.lineage.edgeIds.has(edge.id) : false;
        const fresherMuted =
          p.fresherOnly && srcNode && dstNode && (!srcNode.fresherEssential || !dstNode.fresherEssential);
        const focusMuted = Boolean((p.focusMode || p.selectedNodeId) && p.lineage && !isActiveEdge);
        const roleMuted =
          p.roleTrack !== 'all' &&
          (!srcNode || !dstNode || !activeRole.nodeIds.has(srcNode.id) || !activeRole.nodeIds.has(dstNode.id));
        const caseMuted =
          p.caseStudy !== 'none' &&
          (!srcNode || !dstNode || !activeCase.nodeIds.has(srcNode.id) || !activeCase.nodeIds.has(dstNode.id));
        const packetMuted = Boolean(p.activePacket);
        const failureMuted = Boolean(p.failureEdgeIds && !isFailureEdge);
        const sectorMuted = Boolean(
          p.focusedSector && isRadial && srcNode?.phaseId !== p.focusedSector && dstNode?.phaseId !== p.focusedSector
        );

        const opacity = isFailureEdge
          ? 1
          : failureMuted
            ? 0.08
            : isActiveEdge
              ? 1
              : packetMuted
                ? 0.08
                : focusMuted || sectorMuted
                  ? 0.09
                  : fresherMuted || roleMuted || caseMuted
                    ? 0.14
                    : edge.isFeedbackLoop
                      ? 0.54
                      : isRadial
                        ? 0.45
                        : 0.72;

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.strokeStyle = isFailureEdge ? '#ef4444' : isActiveEdge ? colors.edgeActive : edgeColor(edge.type, colors);
        ctx.lineWidth = isFailureEdge ? 2.6 : isActiveEdge ? 2.1 : edge.type === 'flow' ? 1.3 : 1.05;
        if (edge.type === 'gate') ctx.setLineDash([4, 3]);
        else if (edge.type === 'review' || edge.type === 'feedback') ctx.setLineDash([6, 4]);
        else if (edge.type === 'escalation') ctx.setLineDash([3, 3]);
        if (p.animateFlow && (isActiveEdge || isFailureEdge)) {
          ctx.lineDashOffset = -((timeMs * 0.025) % 40);
        }
        ctx.stroke(path);
        ctx.restore();

        // Crisp pulse dot along active / failure edges (zero SMIL)
        if (p.animateFlow && (isActiveEdge || isFailureEdge) && srcPos && dstPos && pulseDrawn < 18) {
          pulseDrawn += 1;
          const t = ((timeMs / 1800) + pulseDrawn * 0.13) % 1;
          const u = 1 - t;
          const px = u * u * srcPos.cx + 2 * u * t * edge.labelX + t * t * dstPos.cx;
          const py = u * u * srcPos.cy + 2 * u * t * edge.labelY + t * t * dstPos.cy;
          ctx.save();
          ctx.fillStyle = isFailureEdge ? '#ef4444' : colors.edgeActive;
          ctx.beginPath();
          ctx.arc(px, py, 3.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Edge labels (skipped automatically when zoomed far out)
        if (showLabels && edge.label && (!focusMuted || isActiveEdge || isFailureEdge) && !packetMuted && !sectorMuted) {
          ctx.save();
          ctx.font = '9px "Geist Mono", monospace';
          const tw = ctx.measureText(edge.label).width;
          const rw = tw + 10;
          const rh = 14;
          ctx.fillStyle = colors.bg;
          ctx.strokeStyle = isFailureEdge ? '#ef4444' : isActiveEdge ? colors.edgeActive : colors.borderSubtle;
          ctx.lineWidth = 0.8;
          ctx.globalAlpha = opacity;
          ctx.beginPath();
          ctx.roundRect(edge.labelX - rw / 2, edge.labelY - rh / 2, rw, rh, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = isFailureEdge ? '#ef4444' : isActiveEdge ? colors.edgeActive : colors.textSecondary;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(edge.label, edge.labelX, edge.labelY + 0.5);
          ctx.restore();
        }
      }

      // 3. Active Packet Trace glowing trail
      if (p.activePacket && cache.packetTrailPath) {
        ctx.save();
        ctx.strokeStyle = p.monoMode ? colors.edgeActive : p.activePacket.accent;
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash([10, 6]);
        if (p.animateFlow) ctx.lineDashOffset = -((timeMs * 0.03) % 32);
        ctx.stroke(cache.packetTrailPath);
        ctx.restore();
      }

      ctx.restore();
    }, []);

    useImperativeHandle(ref, () => ({
      draw(cam: CameraState) {
        drawFrame(cam, performance.now());
      },
    }), [drawFrame]);

    // Trigger redraw on any prop update via explicit lightweight render tick ref
    const renderKey = props;
    useEffect(() => {
      if (renderKey) drawFrame(propsRef.current.cameraRef.current, performance.now());
    }, [drawFrame, renderKey]);

    useEffect(() => {
      if (!props.animateFlow) return;
      let rafId = 0;
      const tick = (now: number) => {
        drawFrame(propsRef.current.cameraRef.current, now);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(rafId);
    }, [drawFrame, props.animateFlow]);

    return (
      <canvas
        ref={canvasRef}
        style={{ width: props.viewportSize.w, height: props.viewportSize.h }}
        className="pointer-events-none absolute inset-0 z-0"
      />
    );
  }
);
