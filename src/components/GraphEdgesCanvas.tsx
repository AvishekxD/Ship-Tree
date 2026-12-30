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
  err: string;
}

interface SampledPath {
  pts: Array<[number, number]>;
  cumLen: number[];
  total: number;
  endX: number;
  endY: number;
  dirX: number;
  dirY: number;
}

const SVG_CMD_RE = /([MLQC])([^MLQC]*)/gi;
const NUM_RE = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;

/**
 * Sample an SVG path (M/L/Q/C) into a lightweight polyline once per layout so
 * directed arrowheads and flow pulse dots track every curve and 90-degree
 * orthogonal corner accurately.
 */
function sampleSvgPath(d: string): SampledPath | null {
  const pts: Array<[number, number]> = [];
  let cx = 0;
  let cy = 0;
  SVG_CMD_RE.lastIndex = 0;
  let match = SVG_CMD_RE.exec(d);
  while (match) {
    const cmd = match[1].toUpperCase();
    const nums = (match[2].match(NUM_RE) ?? []).map(Number);
    if (cmd === 'M' && nums.length >= 2) {
      cx = nums[0];
      cy = nums[1];
      pts.push([cx, cy]);
      for (let i = 2; i + 1 < nums.length; i += 2) {
        cx = nums[i];
        cy = nums[i + 1];
        pts.push([cx, cy]);
      }
    } else if (cmd === 'L') {
      for (let i = 0; i + 1 < nums.length; i += 2) {
        cx = nums[i];
        cy = nums[i + 1];
        pts.push([cx, cy]);
      }
    } else if (cmd === 'Q') {
      for (let i = 0; i + 3 < nums.length; i += 4) {
        const sx = cx;
        const sy = cy;
        const qx = nums[i];
        const qy = nums[i + 1];
        const ex = nums[i + 2];
        const ey = nums[i + 3];
        const steps = 6;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const u = 1 - t;
          pts.push([u * u * sx + 2 * u * t * qx + t * t * ex, u * u * sy + 2 * u * t * qy + t * t * ey]);
        }
        cx = ex;
        cy = ey;
      }
    } else if (cmd === 'C') {
      for (let i = 0; i + 5 < nums.length; i += 6) {
        const sx = cx;
        const sy = cy;
        const c1x = nums[i];
        const c1y = nums[i + 1];
        const c2x = nums[i + 2];
        const c2y = nums[i + 3];
        const ex = nums[i + 4];
        const ey = nums[i + 5];
        const steps = 10;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const u = 1 - t;
          pts.push([
            u * u * u * sx + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * ex,
            u * u * u * sy + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * ey,
          ]);
        }
        cx = ex;
        cy = ey;
      }
    }
    match = SVG_CMD_RE.exec(d);
  }
  if (pts.length < 2) return null;
  const cumLen = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    cumLen.push(total);
  }
  if (total < 1) return null;
  const end = pts[pts.length - 1];
  let px = pts[pts.length - 2][0];
  let py = pts[pts.length - 2][1];
  for (let i = pts.length - 2; i >= 0; i--) {
    const dist = Math.hypot(end[0] - pts[i][0], end[1] - pts[i][1]);
    if (dist >= 1.5 || i === 0) {
      px = pts[i][0];
      py = pts[i][1];
      break;
    }
  }
  const dLen = Math.hypot(end[0] - px, end[1] - py) || 1;
  return {
    pts,
    cumLen,
    total,
    endX: end[0],
    endY: end[1],
    dirX: (end[0] - px) / dLen,
    dirY: (end[1] - py) / dLen,
  };
}

function pointAtFraction(sp: SampledPath, t: number): [number, number] {
  const target = Math.max(0, Math.min(1, t)) * sp.total;
  let lo = 0;
  let hi = sp.cumLen.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (sp.cumLen[mid] <= target) lo = mid;
    else hi = mid;
  }
  const segLen = sp.cumLen[hi] - sp.cumLen[lo] || 1;
  const f = (target - sp.cumLen[lo]) / segLen;
  return [
    sp.pts[lo][0] + (sp.pts[hi][0] - sp.pts[lo][0]) * f,
    sp.pts[lo][1] + (sp.pts[hi][1] - sp.pts[lo][1]) * f,
  ];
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
    err: g('--status-err-text', light ? '#b91c1c' : '#f87171'),
  };
}

function edgeColor(type: EdgeType, c: CachedColors, mono: boolean): string {
  if (type === 'escalation') return mono ? c.edgeActive : c.err;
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
      fanLayout: GraphLayout | null;
      edgePaths: Map<string, Path2D>;
      edgeSamples: Map<string, SampledPath>;
      branchPaths: Map<string, Path2D>;
      branchSamples: Map<string, SampledPath>;
      activeFan: Path2D | null;
      dimFan: Path2D | null;
      focusedSector: PhaseId | null;
      packetTrailStr: string;
      packetTrailPath: Path2D | null;
      colors: CachedColors | null;
      themeKey: string;
    }>({
      layout: null,
      fanLayout: null,
      edgePaths: new Map(),
      edgeSamples: new Map(),
      branchPaths: new Map(),
      branchSamples: new Map(),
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
        cache.fanLayout = null;
        cache.edgePaths = new Map();
        cache.edgeSamples = new Map();
        cache.branchPaths = new Map();
        cache.branchSamples = new Map();
        for (const e of p.layout.edges) {
          cache.edgePaths.set(e.id, new Path2D(e.d));
          const sp = sampleSvgPath(e.d);
          if (sp) cache.edgeSamples.set(e.id, sp);
        }
        for (const br of p.layout.branches) {
          if (br.isCoreSpoke) {
            cache.branchPaths.set(br.id, new Path2D(br.d));
            const sp = sampleSvgPath(br.d);
            if (sp) cache.branchSamples.set(br.id, sp);
          }
        }
        cache.focusedSector = null;
        cache.activeFan = null;
        cache.dimFan = null;
      }

      if (p.layout.style === 'radial' && (cache.fanLayout !== p.layout || cache.focusedSector !== p.focusedSector)) {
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
        cache.fanLayout = p.layout;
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

          // Smooth rAF flow pulse along core spoke (exact polyline, zero SMIL)
          if (p.animateFlow && !p.selectedNodeId && !p.activePacket && !p.failureEdgeIds && !dimBranch) {
            const sp = cache.branchSamples.get(br.id);
            if (sp) {
              const t = (timeMs / (2800 + (idx % 4) * 450) + idx * 0.17) % 1;
              const [px, py] = pointAtFraction(sp, t);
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

        const failStroke = p.monoMode ? colors.edgeActive : colors.err;
        const strokeCol = isFailureEdge
          ? failStroke
          : isActiveEdge
            ? colors.edgeActive
            : edgeColor(edge.type, colors, p.monoMode);

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = isFailureEdge ? 2.6 : isActiveEdge ? 2.1 : edge.type === 'flow' ? 1.3 : 1.05;
        if (edge.type === 'gate') ctx.setLineDash([4, 3]);
        else if (edge.type === 'review' || edge.type === 'feedback') ctx.setLineDash([6, 4]);
        else if (edge.type === 'escalation') ctx.setLineDash([3, 3]);
        if (p.animateFlow && (isActiveEdge || isFailureEdge)) {
          ctx.lineDashOffset = -((timeMs * 0.025) % 40);
        }
        ctx.stroke(path);
        ctx.restore();

        // Directed arrowhead at target end of each edge
        const sp = cache.edgeSamples.get(edge.id);
        if (sp && opacity > 0.12) {
          const headLen = isFailureEdge ? 8.5 : isActiveEdge ? 7.5 : 6;
          const headW = isFailureEdge ? 4.2 : isActiveEdge ? 3.8 : 3;
          const bx = sp.endX - sp.dirX * headLen;
          const by = sp.endY - sp.dirY * headLen;
          const px = -sp.dirY * headW;
          const py = sp.dirX * headW;
          ctx.save();
          ctx.globalAlpha = opacity;
          ctx.fillStyle = isFailureEdge || isActiveEdge ? strokeCol : colors.arrowMuted;
          ctx.beginPath();
          ctx.moveTo(sp.endX, sp.endY);
          ctx.lineTo(bx + px, by + py);
          ctx.lineTo(bx - px, by - py);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Crisp pulse dot following exact sampled edge path (zero SMIL)
        if (p.animateFlow && (isActiveEdge || isFailureEdge) && sp && pulseDrawn < 18) {
          pulseDrawn += 1;
          const t = (timeMs / 1800 + pulseDrawn * 0.13) % 1;
          const [px, py] = pointAtFraction(sp, t);
          ctx.save();
          ctx.fillStyle = isFailureEdge ? failStroke : colors.edgeActive;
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
          ctx.strokeStyle = isFailureEdge ? failStroke : isActiveEdge ? colors.edgeActive : colors.borderSubtle;
          ctx.lineWidth = 0.8;
          ctx.globalAlpha = opacity;
          ctx.beginPath();
          ctx.roundRect(edge.labelX - rw / 2, edge.labelY - rh / 2, rw, rh, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = isFailureEdge ? failStroke : isActiveEdge ? colors.edgeActive : colors.textSecondary;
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
        className="pointer-events-none absolute inset-0 z-[1]"
      />
    );
  }
);
