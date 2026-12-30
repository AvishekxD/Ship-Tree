import { PHASES, NODES_BY_PHASE, EDGES } from '../data';
import type { EdgeStyle, EdgeType, PhaseId, ProductionNode, ProductionPhase, TreeStyle } from '../types/production';

export interface PositionedNode {
  node: ProductionNode;
  x: number;
  y: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

export interface PhaseColumnLayout {
  phase: ProductionPhase;
  x: number;
  y: number;
  width: number;
  height: number;
  collapsed: boolean;
  nodeCount: number;
  hubX?: number;
  hubY?: number;
  tierLabel?: string;
}

export interface RoutedEdge {
  id: string;
  from: string;
  to: string;
  type: EdgeType;
  label?: string;
  d: string;
  labelX: number;
  labelY: number;
  isFeedbackLoop: boolean;
}

export interface PhaseBranch {
  id: string;
  phaseId: PhaseId;
  accent: string;
  d: string;
  isCoreSpoke?: boolean;
}

export interface GraphLayout {
  style: TreeStyle;
  width: number;
  height: number;
  centerX?: number;
  centerY?: number;
  guideRadii?: number[];
  columns: PhaseColumnLayout[];
  nodes: PositionedNode[];
  nodeLookup: Record<string, PositionedNode>;
  edges: RoutedEdge[];
  branches: PhaseBranch[];
  tierBands?: Array<{ label: string; y: number; height: number }>;
}

export interface LayoutOptions {
  edgeStyle?: EdgeStyle;
  focusedSector?: PhaseId | null;
}

function getNodeHeight(shape: ProductionNode['shape']): number {
  switch (shape) {
    case 'circle':
      return 84;
    case 'diamond':
      return 82;
    case 'pill':
      return 64;
    default:
      return 84;
  }
}

/** Smooth rounded 90-degree Manhattan path between waypoints. */
function roundedOrthoPath(points: Array<[number, number]>, radius = 10): string {
  if (points.length < 2) return '';
  if (points.length === 2) return `M ${points[0][0]} ${points[0][1]} L ${points[1][0]} ${points[1][1]}`;
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];
    const v1x = cx - px;
    const v1y = cy - py;
    const v2x = nx - cx;
    const v2y = ny - cy;
    const l1 = Math.hypot(v1x, v1y);
    const l2 = Math.hypot(v2x, v2y);
    if (l1 < 0.5 || l2 < 0.5) {
      d += ` L ${cx} ${cy}`;
      continue;
    }
    const r = Math.min(radius, l1 / 2, l2 / 2);
    const bx = cx - (v1x / l1) * r;
    const by = cy - (v1y / l1) * r;
    const ax = cx + (v2x / l2) * r;
    const ay = cy + (v2y / l2) * r;
    d += ` L ${bx} ${by} Q ${cx} ${cy} ${ax} ${ay}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  pad: number
): boolean {
  return (
    ax - pad < bx + bw &&
    ax + aw + pad > bx &&
    ay - pad < by + bh &&
    ay + ah + pad > by
  );
}

const LAYOUT_CACHE = new Map<string, GraphLayout>();
const MAX_LAYOUT_CACHE = 24;

export function computeGraphLayout(
  collapsedPhases: PhaseId[],
  style: TreeStyle = 'horizontal',
  options: LayoutOptions = {}
): GraphLayout {
  const edgeStyle: EdgeStyle = options.edgeStyle ?? 'bezier';
  const focusedSector: PhaseId | null = options.focusedSector ?? null;
  const cacheKey = `${style}|${edgeStyle}|${focusedSector ?? ''}|${[...collapsedPhases].sort().join(',')}`;
  const cached = LAYOUT_CACHE.get(cacheKey);
  if (cached) return cached;

  let result: GraphLayout;
  if (style === 'vertical') result = computeVerticalLayout(collapsedPhases, edgeStyle);
  else if (style === 'radial') result = computeRadialLayout(collapsedPhases, edgeStyle, focusedSector);
  else if (style === 'pyramid') result = computePyramidLayout(collapsedPhases, edgeStyle);
  else result = computeHorizontalLayout(collapsedPhases, edgeStyle);

  if (LAYOUT_CACHE.size >= MAX_LAYOUT_CACHE) {
    const firstKey = LAYOUT_CACHE.keys().next().value;
    if (firstKey !== undefined) LAYOUT_CACHE.delete(firstKey);
  }
  LAYOUT_CACHE.set(cacheKey, result);
  return result;
}

function computeHorizontalLayout(collapsedPhases: PhaseId[], edgeStyle: EdgeStyle): GraphLayout {
  const PAD_X = 56;
  const PAD_TOP = 108;
  const PAD_BOTTOM = 132;
  const COL_GAP = 72;
  const COL_WIDTH_SINGLE = 296;
  const COL_WIDTH_WIDE = 628;
  const COL_WIDTH_COLLAPSED = 76;
  const INNER_COL_GAP = 36;
  const ROW_GAP = 24;

  const collapsedSet = new Set(collapsedPhases);
  const columns: PhaseColumnLayout[] = [];
  const nodes: PositionedNode[] = [];
  const nodeLookup: Record<string, PositionedNode> = {};

  let cursorX = PAD_X;
  let maxColumnBottom = PAD_TOP + 620;

  for (const phase of PHASES) {
    const phaseNodes = NODES_BY_PHASE[phase.id] ?? [];
    const collapsed = collapsedSet.has(phase.id);
    const width = collapsed
      ? COL_WIDTH_COLLAPSED
      : phase.wideLayout
        ? COL_WIDTH_WIDE
        : COL_WIDTH_SINGLE;

    let colBottom = PAD_TOP + 120;

    if (!collapsed) {
      if (phase.wideLayout) {
        const leftNodes = phaseNodes.filter((n) => (n.column ?? 0) === 0);
        const rightNodes = phaseNodes.filter((n) => n.column === 1);
        const subWidth = (COL_WIDTH_WIDE - 32 - INNER_COL_GAP) / 2;

        let yL = PAD_TOP + 18;
        for (const node of leftNodes) {
          const h = getNodeHeight(node.shape);
          const x = cursorX + 16;
          const pos: PositionedNode = { node, x, y: yL, width: subWidth, height: h, cx: x + subWidth / 2, cy: yL + h / 2 };
          nodes.push(pos);
          nodeLookup[node.id] = pos;
          yL += h + ROW_GAP;
        }

        let yR = PAD_TOP + 18;
        for (const node of rightNodes) {
          const h = getNodeHeight(node.shape);
          const x = cursorX + 16 + subWidth + INNER_COL_GAP;
          const pos: PositionedNode = { node, x, y: yR, width: subWidth, height: h, cx: x + subWidth / 2, cy: yR + h / 2 };
          nodes.push(pos);
          nodeLookup[node.id] = pos;
          yR += h + ROW_GAP;
        }
        colBottom = Math.max(yL, yR);
      } else {
        let y = PAD_TOP + 18;
        const innerW = COL_WIDTH_SINGLE - 32;
        for (const node of phaseNodes) {
          const h = getNodeHeight(node.shape);
          const x = cursorX + 16;
          const pos: PositionedNode = { node, x, y, width: innerW, height: h, cx: x + innerW / 2, cy: y + h / 2 };
          nodes.push(pos);
          nodeLookup[node.id] = pos;
          y += h + ROW_GAP;
        }
        colBottom = y;
      }
    }

    if (colBottom > maxColumnBottom) maxColumnBottom = colBottom;

    columns.push({ phase, x: cursorX, y: 36, width, height: 0, collapsed, nodeCount: phaseNodes.length });
    cursorX += width + COL_GAP;
  }

  const totalHeight = maxColumnBottom + PAD_BOTTOM;
  const totalWidth = cursorX - COL_GAP + PAD_X;

  for (const col of columns) {
    col.height = maxColumnBottom - 36 + 16;
  }

  const edges = routeEdges(nodeLookup, 'horizontal', edgeStyle, maxColumnBottom, totalWidth / 2);

  return { style: 'horizontal', width: totalWidth, height: totalHeight, columns, nodes, nodeLookup, edges, branches: [] };
}

function computeVerticalLayout(collapsedPhases: PhaseId[], edgeStyle: EdgeStyle): GraphLayout {
  const PAD_X = 72;
  const PAD_Y = 48;
  const BAND_WIDTH = 1220;
  const COLS_PER_ROW = 4;
  const INNER_PAD = 24;
  const GAP_X = 24;
  const GAP_Y = 24;
  const BAND_GAP = 42;
  const HEADER_H = 56;
  const NODE_W = (BAND_WIDTH - INNER_PAD * 2 - GAP_X * (COLS_PER_ROW - 1)) / COLS_PER_ROW;

  const collapsedSet = new Set(collapsedPhases);
  const columns: PhaseColumnLayout[] = [];
  const nodes: PositionedNode[] = [];
  const nodeLookup: Record<string, PositionedNode> = {};

  let cursorY = PAD_Y;

  for (const phase of PHASES) {
    const phaseNodes = NODES_BY_PHASE[phase.id] ?? [];
    const collapsed = collapsedSet.has(phase.id);
    let bandH = HEADER_H;

    if (!collapsed) {
      const rowCount = Math.ceil(phaseNodes.length / COLS_PER_ROW);
      let rowTop = cursorY + HEADER_H + 20;
      for (let r = 0; r < rowCount; r++) {
        const slice = phaseNodes.slice(r * COLS_PER_ROW, (r + 1) * COLS_PER_ROW);
        const maxH = Math.max(...slice.map((n) => getNodeHeight(n.shape)), 72);
        slice.forEach((node, idx) => {
          const h = getNodeHeight(node.shape);
          const x = PAD_X + INNER_PAD + idx * (NODE_W + GAP_X);
          const y = rowTop + (maxH - h) / 2;
          const pos: PositionedNode = { node, x, y, width: NODE_W, height: h, cx: x + NODE_W / 2, cy: y + h / 2 };
          nodes.push(pos);
          nodeLookup[node.id] = pos;
        });
        rowTop += maxH + GAP_Y;
      }
      bandH = rowTop - cursorY + 8;
    }

    columns.push({
      phase,
      x: PAD_X,
      y: cursorY,
      width: BAND_WIDTH,
      height: bandH,
      collapsed,
      nodeCount: phaseNodes.length,
    });
    cursorY += bandH + BAND_GAP;
  }

  const totalWidth = BAND_WIDTH + PAD_X * 2;
  const totalHeight = cursorY + 60;
  const edges = routeEdges(nodeLookup, 'vertical', edgeStyle, totalHeight, totalWidth / 2);

  return { style: 'vertical', width: totalWidth, height: totalHeight, columns, nodes, nodeLookup, edges, branches: [] };
}

/** 4th topology: centered Org Pyramid widening from Executive Strategy down to Production Systems. */
function computePyramidLayout(collapsedPhases: PhaseId[], edgeStyle: EdgeStyle): GraphLayout {
  const TIERS: Array<{ label: string; phaseIds: PhaseId[]; perRow: number; colW: number }> = [
    { label: 'Tier 1: Leadership & Product Vision', phaseIds: ['strategy'], perRow: 5, colW: 1260 },
    { label: 'Tier 2: Design & Organization', phaseIds: ['design', 'teams'], perRow: 4, colW: 920 },
    { label: 'Tier 3: Rituals & Security Governance', phaseIds: ['collab', 'security'], perRow: 4, colW: 960 },
    { label: 'Tier 4: Code Craft, Review & AI Agents', phaseIds: ['git', 'review', 'ai'], perRow: 3, colW: 760 },
    { label: 'Tier 5: Delivery Engine & Live Systems', phaseIds: ['cicd', 'infra', 'sre', 'growth'], perRow: 3, colW: 740 },
  ];

  const MAX_WIDTH = 3200;
  const CENTER_X = MAX_WIDTH / 2;
  const TIER_GAP = 64;
  const PHASE_GAP = 32;
  const HEADER_H = 54;
  const INNER_PAD = 18;
  const GAP_X = 16;
  const GAP_Y = 24;

  const phaseById = Object.fromEntries(PHASES.map((p) => [p.id, p])) as Record<PhaseId, ProductionPhase>;
  const collapsedSet = new Set(collapsedPhases);
  const columns: PhaseColumnLayout[] = [];
  const nodes: PositionedNode[] = [];
  const nodeLookup: Record<string, PositionedNode> = {};
  const tierBands: Array<{ label: string; y: number; height: number }> = [];

  let cursorY = 64;

  for (const tier of TIERS) {
    const tierTop = cursorY;
    cursorY += 32;
    const totalRowW =
      tier.phaseIds.length * tier.colW + (tier.phaseIds.length - 1) * PHASE_GAP;
    let phaseX = CENTER_X - totalRowW / 2;

    const heights = tier.phaseIds.map((pid) => {
      const phaseNodes = NODES_BY_PHASE[pid] ?? [];
      if (collapsedSet.has(pid)) return HEADER_H;
      const rows = Math.ceil(phaseNodes.length / tier.perRow);
      return HEADER_H + 20 + rows * 84 + Math.max(0, rows - 1) * GAP_Y + 20;
    });
    const maxTierH = Math.max(...heights, HEADER_H);

    for (const pid of tier.phaseIds) {
      const phase = phaseById[pid];
      const phaseNodes = NODES_BY_PHASE[pid] ?? [];
      const collapsed = collapsedSet.has(pid);

      columns.push({
        phase,
        x: phaseX,
        y: cursorY,
        width: tier.colW,
        height: collapsed ? HEADER_H : maxTierH,
        collapsed,
        nodeCount: phaseNodes.length,
        tierLabel: tier.label,
      });

      if (!collapsed) {
        const nodeW = (tier.colW - INNER_PAD * 2 - GAP_X * (tier.perRow - 1)) / tier.perRow;
        const rowCount = Math.ceil(phaseNodes.length / tier.perRow);
        let rowTop = cursorY + HEADER_H + 20;
        for (let r = 0; r < rowCount; r++) {
          const slice = phaseNodes.slice(r * tier.perRow, (r + 1) * tier.perRow);
          slice.forEach((node, idx) => {
            const h = Math.min(getNodeHeight(node.shape), 82);
            const x = phaseX + INNER_PAD + idx * (nodeW + GAP_X);
            const y = rowTop + (82 - h) / 2;
            const pos: PositionedNode = {
              node,
              x,
              y,
              width: nodeW,
              height: h,
              cx: x + nodeW / 2,
              cy: y + h / 2,
            };
            nodes.push(pos);
            nodeLookup[node.id] = pos;
          });
          rowTop += 84 + GAP_Y;
        }
      }

      phaseX += tier.colW + PHASE_GAP;
    }

    tierBands.push({ label: tier.label, y: tierTop, height: maxTierH + 46 });
    cursorY += maxTierH + TIER_GAP;
  }

  const totalHeight = cursorY + 48;
  const edges = routeEdges(nodeLookup, 'pyramid', edgeStyle, totalHeight, CENTER_X);

  return {
    style: 'pyramid',
    width: MAX_WIDTH,
    height: totalHeight,
    centerX: CENTER_X,
    columns,
    nodes,
    nodeLookup,
    edges,
    branches: [],
    tierBands,
  };
}

/** Collision-free radial orbital constellation centered on ShipTree Core. */
function computeRadialLayout(
  collapsedPhases: PhaseId[],
  edgeStyle: EdgeStyle,
  focusedSector: PhaseId | null
): GraphLayout {
  const TOTAL_SIZE = 5200;
  const CENTER_X = TOTAL_SIZE / 2;
  const CENTER_Y = TOTAL_SIZE / 2;

  const collapsedSet = new Set(collapsedPhases);
  const columns: PhaseColumnLayout[] = [];
  const nodes: PositionedNode[] = [];
  const nodeLookup: Record<string, PositionedNode> = {};
  const branches: PhaseBranch[] = [];

  const phaseCount = PHASES.length;
  const focusedArc = focusedSector ? 1.24 : (Math.PI * 2) / phaseCount;
  const otherArc = focusedSector ? (Math.PI * 2 - focusedArc) / (phaseCount - 1) : focusedArc;

  // Anchor focused sector cleanly at the top arc (-PI/2) regardless of which phase index is selected
  const focusedIdx = focusedSector ? PHASES.findIndex((p) => p.id === focusedSector) : -1;
  let runningAngle =
    focusedIdx >= 0
      ? -Math.PI / 2 - focusedArc / 2 - focusedIdx * otherArc
      : -Math.PI / 2 - ((Math.PI * 2) / phaseCount) / 2;

  const phaseRadiusMain = focusedSector ? 560 : 620;
  const ringRadiiSet = new Set<number>([phaseRadiusMain]);

  PHASES.forEach((phase) => {
    const isFocused = focusedSector === phase.id;
    const hasFocus = Boolean(focusedSector);
    const sectorSpan = hasFocus ? (isFocused ? focusedArc : otherArc) : (Math.PI * 2) / phaseCount;
    const angle = runningAngle + sectorSpan / 2;
    runningAngle += sectorSpan;

    const phaseRadius = hasFocus ? (isFocused ? 560 : 500) : 620;
    const baseNodeR = hasFocus ? (isFocused ? 920 : 960) : 1020;
    const nodeW = isFocused ? 236 : hasFocus ? 186 : 210;
    const nodePad = 14;

    const phaseNodes = NODES_BY_PHASE[phase.id] ?? [];
    const collapsed = collapsedSet.has(phase.id);

    const hubX = CENTER_X + Math.cos(angle) * phaseRadius;
    const hubY = CENTER_Y + Math.sin(angle) * phaseRadius;

    const ctrlR = phaseRadius * 0.52;
    const ctrlAngle = angle + 0.08;
    const scx = CENTER_X + Math.cos(ctrlAngle) * ctrlR;
    const scy = CENTER_Y + Math.sin(ctrlAngle) * ctrlR;
    branches.push({
      id: `core-spoke-${phase.id}`,
      phaseId: phase.id,
      accent: phase.accent,
      d: `M ${CENTER_X} ${CENTER_Y} Q ${scx} ${scy}, ${hubX} ${hubY}`,
      isCoreSpoke: true,
    });

    const hubW = isFocused ? 208 : 192;
    const hubH = 56;
    columns.push({
      phase,
      x: hubX - hubW / 2,
      y: hubY - hubH / 2,
      width: hubW,
      height: hubH,
      collapsed,
      nodeCount: phaseNodes.length,
      hubX,
      hubY,
    });

    if (!collapsed) {
      const arcPad = sectorSpan * (isFocused ? 0.06 : 0.08);
      const usableArc = sectorSpan - arcPad * 2;
      const perRing = isFocused ? 4 : phase.wideLayout ? 2 : 2;
      let maxSectorR = baseNodeR;

      phaseNodes.forEach((node, nIdx) => {
        const ring = Math.floor(nIdx / perRing);
        const posInRing = nIdx % perRing;
        const countInRing = Math.min(perRing, phaseNodes.length - ring * perRing);

        const nodeAngle =
          countInRing === 1
            ? angle
            : angle - usableArc / 2 + (posInRing / (countInRing - 1)) * usableArc;

        const h = Math.min(getNodeHeight(node.shape), isFocused ? 76 : 70);

        // Collision-free outward packing inside this node's radial ray
        let r = baseNodeR + ring * 116;
        if (ring === 0 && nIdx === 0) ringRadiiSet.add(r);
        let cx = CENTER_X + Math.cos(nodeAngle) * r;
        let cy = CENTER_Y + Math.sin(nodeAngle) * r;
        let guard = 0;
        while (guard < 60) {
          const x0 = cx - nodeW / 2;
          const y0 = cy - h / 2;
          let collides = false;
          for (const existing of nodes) {
            if (rectsOverlap(x0, y0, nodeW, h, existing.x, existing.y, existing.width, existing.height, nodePad)) {
              collides = true;
              break;
            }
          }
          if (!collides) break;
          r += 34;
          cx = CENTER_X + Math.cos(nodeAngle) * r;
          cy = CENTER_Y + Math.sin(nodeAngle) * r;
          guard += 1;
        }
        if (r > maxSectorR) maxSectorR = r;

        const pos: PositionedNode = {
          node,
          x: cx - nodeW / 2,
          y: cy - h / 2,
          width: nodeW,
          height: h,
          cx,
          cy,
        };
        nodes.push(pos);
        nodeLookup[node.id] = pos;

        const brCtrlR = (phaseRadius + r) / 2;
        const brCtrlA = (angle + nodeAngle) / 2;
        const bcx = CENTER_X + Math.cos(brCtrlA) * brCtrlR;
        const bcy = CENTER_Y + Math.sin(brCtrlA) * brCtrlR;
        branches.push({
          id: `hub-branch-${phase.id}-${node.id}`,
          phaseId: phase.id,
          accent: phase.accent,
          d: `M ${hubX} ${hubY} Q ${bcx} ${bcy}, ${cx} ${cy}`,
        });
      });

      ringRadiiSet.add(Math.round(maxSectorR / 100) * 100);
    }
  });

  const sortedRadii = Array.from(ringRadiiSet).sort((a, b) => a - b);
  const guideRadii = [
    phaseRadiusMain,
    ...sortedRadii.filter((r) => r > phaseRadiusMain + 200).filter((_, i, arr) => i === 0 || i === arr.length - 1 || i === Math.floor(arr.length / 2)),
  ];

  const edges = routeEdges(nodeLookup, 'radial', edgeStyle, TOTAL_SIZE, CENTER_X);

  return {
    style: 'radial',
    width: TOTAL_SIZE,
    height: TOTAL_SIZE,
    centerX: CENTER_X,
    centerY: CENTER_Y,
    guideRadii,
    columns,
    nodes,
    nodeLookup,
    edges,
    branches,
  };
}

function routeEdges(
  nodeLookup: Record<string, PositionedNode>,
  style: TreeStyle,
  edgeStyle: EdgeStyle,
  maxBottom: number,
  centerX: number
): RoutedEdge[] {
  const edges: RoutedEdge[] = [];
  let feedbackIdx = 0;
  const ortho = edgeStyle === 'orthogonal';

  for (const edge of EDGES) {
    const src = nodeLookup[edge.from];
    const dst = nodeLookup[edge.to];
    if (!src || !dst) continue;

    if (style === 'radial') {
      const CENTER = centerX;
      const dx1 = src.cx - CENTER;
      const dy1 = src.cy - CENTER;
      const dx2 = dst.cx - CENTER;
      const dy2 = dst.cy - CENTER;
      const a1 = Math.atan2(dy1, dx1);
      const a2 = Math.atan2(dy2, dx2);
      const r1 = Math.hypot(dx1, dy1);
      const r2 = Math.hypot(dx2, dy2);

      let delta = a2 - a1;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const midA = a1 + delta / 2;

      const samePhase = src.node.phaseId === dst.node.phaseId;
      const isLongFeedback = edge.type === 'feedback' && !samePhase;

      if (ortho && !samePhase) {
        const arcR = isLongFeedback ? Math.max(r1, r2) + 180 : Math.max(760, Math.min(r1, r2) - 55);
        const p1x = CENTER + Math.cos(a1) * arcR;
        const p1y = CENTER + Math.sin(a1) * arcR;
        const p2x = CENTER + Math.cos(a2) * arcR;
        const p2y = CENTER + Math.sin(a2) * arcR;
        const sweep = delta >= 0 ? 1 : 0;
        const d = `M ${src.cx} ${src.cy} L ${p1x} ${p1y} A ${arcR} ${arcR} 0 0 ${sweep} ${p2x} ${p2y} L ${dst.cx} ${dst.cy}`;
        edges.push({
          id: edge.id,
          from: edge.from,
          to: edge.to,
          type: edge.type,
          label: edge.label,
          d,
          labelX: CENTER + Math.cos(midA) * arcR,
          labelY: CENTER + Math.sin(midA) * arcR,
          isFeedbackLoop: isLongFeedback,
        });
        continue;
      }

      const bowRadius = samePhase
        ? (r1 + r2) / 2
        : isLongFeedback
          ? Math.max(r1, r2) + 210
          : Math.max(780, Math.min(r1, r2) - 80);

      const qx = CENTER + Math.cos(midA) * bowRadius;
      const qy = CENTER + Math.sin(midA) * bowRadius;
      const d = `M ${src.cx} ${src.cy} Q ${qx} ${qy}, ${dst.cx} ${dst.cy}`;
      edges.push({
        id: edge.id,
        from: edge.from,
        to: edge.to,
        type: edge.type,
        label: edge.label,
        d,
        labelX: (src.cx + 2 * qx + dst.cx) / 4,
        labelY: (src.cy + 2 * qy + dst.cy) / 4,
        isFeedbackLoop: isLongFeedback,
      });
      continue;
    }

    if (style === 'vertical' || style === 'pyramid') {
      const sameRow = Math.abs(src.cy - dst.cy) < 24;
      const isFeedback = edge.type === 'feedback' && Math.abs(dst.cy - src.cy) > 500;
      if (isFeedback) {
        const railX = style === 'pyramid' ? 28 + (feedbackIdx % 3) * 18 : 24 + (feedbackIdx % 2) * 14;
        feedbackIdx += 1;
        // Route cleanly along the bottom of src row -> outer left rail -> target top/left so cards are never bisected
        const exitY = src.y + src.height + 14;
        const enterY = dst.y - 12;
        const d = roundedOrthoPath(
          [[src.cx, src.y + src.height], [src.cx, exitY], [railX, exitY], [railX, enterY], [dst.cx, enterY], [dst.cx, dst.y]],
          ortho ? 8 : 18
        );
        edges.push({
          id: edge.id,
          from: edge.from,
          to: edge.to,
          type: edge.type,
          label: edge.label,
          d,
          labelX: railX + 44,
          labelY: (exitY + enterY) / 2,
          isFeedbackLoop: true,
        });
      } else if (sameRow) {
        const horizGap = Math.abs(dst.cx - src.cx);
        if (horizGap > src.width + 90) {
          // Arc over intermediate cards in the same row
          const liftY = Math.min(src.y, dst.y) - 18;
          const d = ortho
            ? roundedOrthoPath([[src.cx, src.y], [src.cx, liftY], [dst.cx, liftY], [dst.cx, dst.y]])
            : `M ${src.cx} ${src.y} Q ${(src.cx + dst.cx) / 2} ${liftY - 10}, ${dst.cx} ${dst.y}`;
          edges.push({
            id: edge.id,
            from: edge.from,
            to: edge.to,
            type: edge.type,
            label: edge.label,
            d,
            labelX: (src.cx + dst.cx) / 2,
            labelY: liftY - 6,
            isFeedbackLoop: false,
          });
        } else {
          const sx = dst.cx > src.cx ? src.x + src.width : src.x;
          const dx = dst.cx > src.cx ? dst.x : dst.x + dst.width;
          const d = `M ${sx} ${src.cy} L ${dx} ${dst.cy}`;
          edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: (sx + dx) / 2, labelY: src.cy - 10, isFeedbackLoop: false });
        }
      } else {
        const goingDown = dst.cy > src.cy;
        const sx = src.cx;
        const sy = goingDown ? src.y + src.height : src.y;
        const dx = dst.cx;
        const dy = goingDown ? dst.y : dst.y + dst.height;
        const midY = (sy + dy) / 2;
        const d = ortho
          ? roundedOrthoPath([[sx, sy], [sx, midY], [dx, midY], [dx, dy]])
          : `M ${sx} ${sy} C ${sx} ${midY}, ${dx} ${midY}, ${dx} ${dy}`;
        edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: (sx + dx) / 2, labelY: midY - 6, isFeedbackLoop: !goingDown });
      }
      continue;
    }

    // Horizontal swimlanes
    const sameColumn = Math.abs(src.cx - dst.cx) < 10;
    const isBackward = dst.cx < src.cx - 80;
    const isLongFeedback = edge.type === 'feedback' && Math.abs(dst.cx - src.cx) > 700;

    if (isLongFeedback) {
      const railY = maxBottom + 34 + (feedbackIdx % 3) * 26;
      feedbackIdx += 1;
      const sx = src.cx;
      const sy = src.y + src.height;
      const dx = dst.cx;
      const dy = dst.y + dst.height;
      const dir = dx < sx ? -1 : 1;
      const d = ortho
        ? roundedOrthoPath([[sx, sy], [sx, railY], [dx, railY], [dx, dy]])
        : `M ${sx} ${sy} C ${sx} ${railY}, ${sx + 60 * dir} ${railY}, ${(sx + dx) / 2} ${railY} C ${dx - 60 * dir} ${railY}, ${dx} ${railY}, ${dx} ${dy}`;
      edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: (sx + dx) / 2, labelY: railY - 8, isFeedbackLoop: true });
      continue;
    }

    if (sameColumn) {
      const goingDown = dst.cy > src.cy;
      const sx = goingDown ? src.cx : src.x + src.width - 4;
      const sy = goingDown ? src.y + src.height : src.cy;
      const dx = goingDown ? dst.cx : dst.x + dst.width - 4;
      const dy = goingDown ? dst.y : dst.cy;
      const d = goingDown
        ? `M ${sx} ${sy} L ${dx} ${dy}`
        : ortho
          ? roundedOrthoPath([[sx, sy], [sx + 30, sy], [dx + 30, dy], [dx, dy]])
          : `M ${sx} ${sy} C ${sx + 38} ${sy}, ${dx + 38} ${dy}, ${dx} ${dy}`;
      edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: goingDown ? sx + 18 : sx + 42, labelY: (sy + dy) / 2, isFeedbackLoop: !goingDown });
      continue;
    }

    if (isBackward) {
      const sx = src.x;
      const sy = src.cy + 10;
      const dx = dst.x + dst.width;
      const dy = dst.cy + 10;
      // Lift cleanly above BOTH node top edges so backward feedback never passes through card body
      const midY = Math.min(src.y, dst.y) - 36;
      const d = ortho
        ? roundedOrthoPath([[sx, sy], [sx - 24, sy], [sx - 24, midY], [dx + 24, midY], [dx + 24, dy], [dx, dy]])
        : `M ${sx} ${sy} C ${sx - 50} ${midY}, ${dx + 50} ${midY}, ${dx} ${dy}`;
      edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: (sx + dx) / 2, labelY: midY + 4, isFeedbackLoop: true });
      continue;
    }

    const sx = src.x + src.width;
    const sy = src.cy;
    const dx = dst.x;
    const dy = dst.cy;
    const midX = (sx + dx) / 2;
    const span = Math.max(42, (dx - sx) * 0.45);
    const d = ortho
      ? roundedOrthoPath([[sx, sy], [midX, sy], [midX, dy], [dx, dy]])
      : `M ${sx} ${sy} C ${sx + span} ${sy}, ${dx - span} ${dy}, ${dx} ${dy}`;
    edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: midX, labelY: (sy + dy) / 2 - 8, isFeedbackLoop: false });
  }

  return edges;
}
