import { PHASES } from './phases';
import { ROLES } from './roles';
import { GLOSSARY } from './glossary';
import { EDGES } from './edges';
import { WALKTHROUGH } from './walkthrough';
import { RACI_ROWS, RACI_TEAMS } from './raci';
import { NODES_STRATEGY_DESIGN } from './nodesStrategyDesign';
import { NODES_ORG_COLLAB } from './nodesOrgCollab';
import { NODES_GIT_REVIEW } from './nodesGitReview';
import { NODES_CICD } from './nodesCiCd';
import { NODES_INFRA_SRE } from './nodesInfraSre';
import { NODES_SECURITY_GROWTH } from './nodesSecurityGrowth';
import { NODES_AI_AGENTS } from './nodesAiAgents';
import { getSizeVerdict, SIZE_META } from './sizeLens';
import { EVOLUTION_STAGES } from './evolution';
import { ROLE_TRACKS, ROLE_TRACK_MAP } from './roleTracks';
import { getBlastRadius, getStandupScript, INFRA_HINTS } from './enrichment';
import { PACKET_TRACES, PACKET_TRACE_MAP } from './packetTraces';
import { CASE_STUDIES, CASE_STUDY_MAP } from './caseStudies';
import { I18N, LANG_OPTIONS } from './i18n';
import type { PhaseId, ProductionEdge, ProductionNode, ProductionPhase, RoleDefinition, GlossaryTerm } from '../types/production';

export const ALL_NODES: ProductionNode[] = [
  ...NODES_STRATEGY_DESIGN,
  ...NODES_ORG_COLLAB,
  ...NODES_GIT_REVIEW,
  ...NODES_CICD,
  ...NODES_INFRA_SRE,
  ...NODES_SECURITY_GROWTH,
  ...NODES_AI_AGENTS,
];

export const PHASE_MAP: Record<PhaseId, ProductionPhase> = Object.fromEntries(
  PHASES.map((p) => [p.id, p])
) as Record<PhaseId, ProductionPhase>;

export const NODE_MAP: Record<string, ProductionNode> = Object.fromEntries(
  ALL_NODES.map((n) => [n.id, n])
);

export const ROLE_MAP: Record<string, RoleDefinition> = Object.fromEntries(
  ROLES.map((r) => [r.id, r])
);

export const GLOSSARY_MAP: Record<string, GlossaryTerm> = Object.fromEntries(
  GLOSSARY.map((g) => [g.id, g])
);

export const NODES_BY_PHASE: Record<PhaseId, ProductionNode[]> = PHASES.reduce((acc, phase) => {
  acc[phase.id] = ALL_NODES.filter((n) => n.phaseId === phase.id).sort((a, b) => a.order - b.order);
  return acc;
}, {} as Record<PhaseId, ProductionNode[]>);

export const INCOMING_EDGES: Record<string, ProductionEdge[]> = {};
export const OUTGOING_EDGES: Record<string, ProductionEdge[]> = {};
for (const edge of EDGES) {
  if (!OUTGOING_EDGES[edge.from]) OUTGOING_EDGES[edge.from] = [];
  OUTGOING_EDGES[edge.from].push(edge);
  if (!INCOMING_EDGES[edge.to]) INCOMING_EDGES[edge.to] = [];
  INCOMING_EDGES[edge.to].push(edge);
}

/** Breadth-first lineage trace returning upstream/downstream node & edge IDs for spotlighting. */
export function traceLineage(
  startNodeId: string,
  maxHops = 2
): { nodeIds: Set<string>; edgeIds: Set<string> } {
  const nodeIds = new Set<string>([startNodeId]);
  const edgeIds = new Set<string>();

  const walk = (dir: 'in' | 'out') => {
    const queue: Array<{ id: string; depth: number }> = [{ id: startNodeId, depth: 0 }];
    const visited = new Set<string>([startNodeId]);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr.depth >= maxHops) continue;
      const list = dir === 'in' ? INCOMING_EDGES[curr.id] : OUTGOING_EDGES[curr.id];
      if (!list) continue;
      for (const edge of list) {
        edgeIds.add(edge.id);
        const nextId = dir === 'in' ? edge.from : edge.to;
        nodeIds.add(nextId);
        if (!visited.has(nextId)) {
          visited.add(nextId);
          queue.push({ id: nextId, depth: curr.depth + 1 });
        }
      }
    }
  };

  walk('in');
  walk('out');

  return { nodeIds, edgeIds };
}

/** Forward-only BFS tracing downstream blast radius when a node fails. */
export function traceFailureBlast(
  startNodeId: string,
  maxHops = 3
): { nodeIds: Set<string>; edgeIds: Set<string> } {
  const nodeIds = new Set<string>([startNodeId]);
  const edgeIds = new Set<string>();
  const queue: Array<{ id: string; depth: number }> = [{ id: startNodeId, depth: 0 }];
  const visited = new Set<string>([startNodeId]);
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.depth >= maxHops) continue;
    const list = OUTGOING_EDGES[curr.id];
    if (!list) continue;
    for (const edge of list) {
      edgeIds.add(edge.id);
      nodeIds.add(edge.to);
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        queue.push({ id: edge.to, depth: curr.depth + 1 });
      }
    }
  }
  return { nodeIds, edgeIds };
}

/** Dev-time integrity validator checking IDs, endpoints, and glossary refs. */
export function validateGraphData(): string[] {
  const warnings: string[] = [];
  const seenNodes = new Set<string>();
  for (const n of ALL_NODES) {
    if (seenNodes.has(n.id)) warnings.push(`Duplicate node id: ${n.id}`);
    seenNodes.add(n.id);
    if (!PHASE_MAP[n.phaseId]) warnings.push(`Unknown phaseId on ${n.id}: ${n.phaseId}`);
    for (const g of n.glossaryIds) {
      if (!GLOSSARY_MAP[g]) warnings.push(`Missing glossary ref '${g}' on node '${n.id}'`);
    }
  }
  const seenEdges = new Set<string>();
  for (const e of EDGES) {
    if (seenEdges.has(e.id)) warnings.push(`Duplicate edge id: ${e.id}`);
    seenEdges.add(e.id);
    if (!NODE_MAP[e.from]) warnings.push(`Orphan edge '${e.id}' from='${e.from}'`);
    if (!NODE_MAP[e.to]) warnings.push(`Orphan edge '${e.id}' to='${e.to}'`);
  }
  for (const w of WALKTHROUGH) {
    if (!NODE_MAP[w.nodeId]) warnings.push(`Invalid walkthrough nodeId '${w.nodeId}'`);
  }
  return warnings;
}

export {
  PHASES,
  ROLES,
  GLOSSARY,
  EDGES,
  WALKTHROUGH,
  RACI_ROWS,
  RACI_TEAMS,
  getSizeVerdict,
  SIZE_META,
  EVOLUTION_STAGES,
  ROLE_TRACKS,
  ROLE_TRACK_MAP,
  getBlastRadius,
  getStandupScript,
  INFRA_HINTS,
  PACKET_TRACES,
  PACKET_TRACE_MAP,
  CASE_STUDIES,
  CASE_STUDY_MAP,
  I18N,
  LANG_OPTIONS,
};
