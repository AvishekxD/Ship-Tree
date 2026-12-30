import { PHASES, NODES_BY_PHASE, EDGES } from '../data';
import type { EdgeType, PhaseId, ProductionNode, ProductionPhase, TreeStyle } from '../types/production';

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
  columns: PhaseColumnLayout[];
  nodes: PositionedNode[];
  nodeLookup: Record<string, PositionedNode>;
  edges: RoutedEdge[];
  branches: PhaseBranch[];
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

export function computeGraphLayout(
  collapsedPhases: PhaseId[],
  style: TreeStyle = 'horizontal'
): GraphLayout {
  if (style === 'vertical') return computeVerticalLayout(collapsedPhases);
  if (style === 'radial') return computeRadialLayout(collapsedPhases);
  return computeHorizontalLayout(collapsedPhases);
}

function computeHorizontalLayout(collapsedPhases: PhaseId[]): GraphLayout {
  const PAD_X = 56;
  const PAD_TOP = 108;
  const PAD_BOTTOM = 132;
  const COL_GAP = 72;
  const COL_WIDTH_SINGLE = 296;
  const COL_WIDTH_WIDE = 628;
  const COL_WIDTH_COLLAPSED = 76;
  const INNER_COL_GAP = 36;
  const ROW_GAP = 22;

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

  const edges = routeEdges(nodeLookup, 'horizontal', maxColumnBottom);

  return { style: 'horizontal', width: totalWidth, height: totalHeight, columns, nodes, nodeLookup, edges, branches: [] };
}

function computeVerticalLayout(collapsedPhases: PhaseId[]): GraphLayout {
  const PAD_X = 64;
  const PAD_Y = 48;
  const BAND_WIDTH = 1220;
  const COLS_PER_ROW = 4;
  const INNER_PAD = 24;
  const GAP_X = 24;
  const GAP_Y = 18;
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
      let rowTop = cursorY + HEADER_H + 18;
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
  const edges = routeEdges(nodeLookup, 'vertical', totalHeight);

  return { style: 'vertical', width: totalWidth, height: totalHeight, columns, nodes, nodeLookup, edges, branches: [] };
}

function computeRadialLayout(collapsedPhases: PhaseId[]): GraphLayout {
  // Generous balanced orbital constellation: Core -> 12 Phase Hubs -> Concentric fanned child trees
  const TOTAL_SIZE = 3900;
  const CENTER_X = TOTAL_SIZE / 2;
  const CENTER_Y = TOTAL_SIZE / 2;
  const PHASE_RADIUS = 560;
  const BASE_NODE_R = 960;
  const NODE_STEP_R = 132;
  const NODE_W = 228;

  const collapsedSet = new Set(collapsedPhases);
  const columns: PhaseColumnLayout[] = [];
  const nodes: PositionedNode[] = [];
  const nodeLookup: Record<string, PositionedNode> = {};
  const branches: PhaseBranch[] = [];

  const phaseCount = PHASES.length;
  const sectorSpan = (Math.PI * 2) / phaseCount;

  PHASES.forEach((phase, idx) => {
    const phaseNodes = NODES_BY_PHASE[phase.id] ?? [];
    const collapsed = collapsedSet.has(phase.id);
    const angle = -Math.PI / 2 + idx * sectorSpan;

    const hubX = CENTER_X + Math.cos(angle) * PHASE_RADIUS;
    const hubY = CENTER_Y + Math.sin(angle) * PHASE_RADIUS;

    // Slight graceful spiral bend on core-to-hub spokes
    const ctrlR = PHASE_RADIUS * 0.52;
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

    columns.push({
      phase,
      x: hubX - 96,
      y: hubY - 28,
      width: 192,
      height: 56,
      collapsed,
      nodeCount: phaseNodes.length,
      hubX,
      hubY,
    });

    if (!collapsed) {
      // Fan nodes along clean circular arc sectors so sibling phases stay well separated
      const arcPad = sectorSpan * 0.11;
      const usableArc = sectorSpan - arcPad * 2;
      const perRing = phase.wideLayout ? 3 : 2;

      phaseNodes.forEach((node, nIdx) => {
        const ring = Math.floor(nIdx / perRing);
        const posInRing = nIdx % perRing;
        const countInRing = Math.min(perRing, phaseNodes.length - ring * perRing);

        const r = BASE_NODE_R + ring * NODE_STEP_R;
        const nodeAngle =
          countInRing === 1
            ? angle
            : angle - usableArc / 2 + (posInRing / (countInRing - 1)) * usableArc;

        const cx = CENTER_X + Math.cos(nodeAngle) * r;
        const cy = CENTER_Y + Math.sin(nodeAngle) * r;
        const h = Math.min(getNodeHeight(node.shape), 72);

        const pos: PositionedNode = {
          node,
          x: cx - NODE_W / 2,
          y: cy - h / 2,
          width: NODE_W,
          height: h,
          cx,
          cy,
        };
        nodes.push(pos);
        nodeLookup[node.id] = pos;

        // Curved tree branch from Phase Hub to each child node (ring 0) or soft arc from hub
        const brCtrlR = (PHASE_RADIUS + r) / 2;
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
    }
  });

  const edges = routeEdges(nodeLookup, 'radial', TOTAL_SIZE);

  return {
    style: 'radial',
    width: TOTAL_SIZE,
    height: TOTAL_SIZE,
    centerX: CENTER_X,
    centerY: CENTER_Y,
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
  maxBottom: number
): RoutedEdge[] {
  const edges: RoutedEdge[] = [];
  let feedbackIdx = 0;

  for (const edge of EDGES) {
    const src = nodeLookup[edge.from];
    const dst = nodeLookup[edge.to];
    if (!src || !dst) continue;

    if (style === 'radial') {
      const CENTER = 1950;
      const dx1 = src.cx - CENTER;
      const dy1 = src.cy - CENTER;
      const dx2 = dst.cx - CENTER;
      const dy2 = dst.cy - CENTER;
      const a1 = Math.atan2(dy1, dx1);
      const a2 = Math.atan2(dy2, dx2);
      const r1 = Math.hypot(dx1, dy1);
      const r2 = Math.hypot(dx2, dy2);

      // Compute shortest signed angular delta so cross-phase arcs curve cleanly around the hub ring
      let delta = a2 - a1;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const midA = a1 + delta / 2;

      const samePhase = src.node.phaseId === dst.node.phaseId;
      const isLongFeedback = edge.type === 'feedback' && !samePhase;
      const bowRadius = samePhase
        ? (r1 + r2) / 2
        : isLongFeedback
          ? Math.max(r1, r2) + 210
          : Math.max(760, Math.min(r1, r2) - 80);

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

    if (style === 'vertical') {
      const sameRow = Math.abs(src.cy - dst.cy) < 20;
      const isFeedback = edge.type === 'feedback' && Math.abs(dst.cy - src.cy) > 500;
      if (isFeedback) {
        const railX = 28 + (feedbackIdx % 2) * 14;
        feedbackIdx += 1;
        const d = `M ${src.x} ${src.cy} C ${railX} ${src.cy}, ${railX} ${dst.cy}, ${dst.x} ${dst.cy}`;
        edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: railX + 36, labelY: (src.cy + dst.cy) / 2, isFeedbackLoop: true });
      } else if (sameRow) {
        const sx = dst.cx > src.cx ? src.x + src.width : src.x;
        const dx = dst.cx > src.cx ? dst.x : dst.x + dst.width;
        const d = `M ${sx} ${src.cy} L ${dx} ${dst.cy}`;
        edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: (sx + dx) / 2, labelY: src.cy - 10, isFeedbackLoop: false });
      } else {
        const goingDown = dst.cy > src.cy;
        const sx = src.cx;
        const sy = goingDown ? src.y + src.height : src.y;
        const dx = dst.cx;
        const dy = goingDown ? dst.y : dst.y + dst.height;
        const midY = (sy + dy) / 2;
        const d = `M ${sx} ${sy} C ${sx} ${midY}, ${dx} ${midY}, ${dx} ${dy}`;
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
      const d = `M ${sx} ${sy} C ${sx} ${railY}, ${sx - 60} ${railY}, ${(sx + dx) / 2} ${railY} C ${dx + 60} ${railY}, ${dx} ${railY}, ${dx} ${dy}`;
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
        : `M ${sx} ${sy} C ${sx + 38} ${sy}, ${dx + 38} ${dy}, ${dx} ${dy}`;
      edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: goingDown ? sx + 18 : sx + 42, labelY: (sy + dy) / 2, isFeedbackLoop: !goingDown });
      continue;
    }

    if (isBackward) {
      const sx = src.x;
      const sy = src.cy + 10;
      const dx = dst.x + dst.width;
      const dy = dst.cy + 10;
      const midY = Math.min(sy, dy) - 36;
      const d = `M ${sx} ${sy} C ${sx - 50} ${midY}, ${dx + 50} ${midY}, ${dx} ${dy}`;
      edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: (sx + dx) / 2, labelY: midY + 4, isFeedbackLoop: true });
      continue;
    }

    const sx = src.x + src.width;
    const sy = src.cy;
    const dx = dst.x;
    const dy = dst.cy;
    const span = Math.max(42, (dx - sx) * 0.45);
    const d = `M ${sx} ${sy} C ${sx + span} ${sy}, ${dx - span} ${dy}, ${dx} ${dy}`;
    edges.push({ id: edge.id, from: edge.from, to: edge.to, type: edge.type, label: edge.label, d, labelX: (sx + dx) / 2, labelY: (sy + dy) / 2 - 8, isFeedbackLoop: false });
  }

  return edges;
}
