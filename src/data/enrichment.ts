import type { BlastRadius, ProductionNode } from '../types/production';

export interface InfraHint {
  latency: string;
  costTrap: string;
}

/** Deterministic failure-mode blast radius badge for every node. */
export function getBlastRadius(node: ProductionNode): BlastRadius {
  if (node.phaseId === 'security' || node.id === 'cicd-sast' || node.id === 'cicd-sca' || node.id === 'cicd-sign' || node.id === 'inf-auth' || node.id === 'inf-waf' || node.id === 'ai-sec-scan' || node.id === 'ai-sandbox') {
    return 'Data Breach';
  }
  if (node.id === 'gro-finops' || node.id === 'inf-storage' || node.id === 'cicd-install' || node.id === 'ai-telemetry') {
    return 'Cloud Waste';
  }
  if (node.phaseId === 'design' || node.id === 'gro-changelog' || node.id === 'gro-support-t1') {
    return 'Bad UX';
  }
  if (node.id === 'col-standup' || node.id === 'sre-alert' || node.id === 'sre-oncall' || node.id === 'sre-postmortem' || node.id === 'org-em' || node.id === 'col-demo-retro') {
    return 'Burnout';
  }
  if (node.id === 'inf-migration' || node.id === 'inf-db' || node.id === 'cicd-canary' || node.id === 'cicd-bluegreen' || node.id === 'cicd-rollback' || node.phaseId === 'sre') {
    return 'Outage';
  }
  if (node.id === 'inf-services' || node.id === 'inf-cache' || node.id === 'inf-queue' || node.id === 'strat-rfc') {
    return 'Double Charge';
  }
  return 'Slow Shipping';
}

/** Concise 2-line standup & interview confidence script generated accurately per node. */
export function getStandupScript(node: ProductionNode): { standup: string; interview: string } {
  const firstTool = node.tools[0] ?? 'our standard tooling';
  const rawWhy = node.whyItMatters.trim().replace(/\.$/, '');
  const whyClause = /^[A-Z][a-z]/.test(rawWhy)
    ? `${rawWhy.charAt(0).toLowerCase()}${rawWhy.slice(1)}`
    : rawWhy;
  return {
    standup: `"I finished the ${node.title.toLowerCase()} check in ${firstTool}. Next I am verifying edge cases before handing off downstream."`,
    interview: `"We use ${node.title} so ${whyClause}. For example, we rely on ${node.tools.slice(0, 2).join(' and ')}."`,
  };
}

/** Real-world p99 latency & cost hints for Phase 08 Infrastructure & Data nodes. */
export const INFRA_HINTS: Record<string, InfraHint> = {
  'inf-dns-cdn': { latency: '5 to 25 ms (edge)', costTrap: 'Uncompressed video/images racking up egress bills.' },
  'inf-waf': { latency: '2 to 5 ms', costTrap: 'Expensive bot-scoring tiers left on static health paths.' },
  'inf-gateway': { latency: '1 to 4 ms', costTrap: 'Idle load balancers running in unused staging regions.' },
  'inf-auth': { latency: '6 to 18 ms', costTrap: 'Calling external auth API on every request instead of local JWT verify.' },
  'inf-compute': { latency: '5 to 40 ms cold', costTrap: 'Over-provisioned always-on pods idling at 8% CPU.' },
  'inf-services': { latency: '15 to 120 ms', costTrap: 'Chaining 6 synchronous microservices inside one hot endpoint.' },
  'inf-db': { latency: '2 to 35 ms', costTrap: 'Missing composite indexes forcing full-table scans & giant CPU upsizes.' },
  'inf-migration': { latency: '0 ms lock (safe)', costTrap: 'Unthrottled backfills spiking WAL storage & replication lag.' },
  'inf-cache': { latency: '< 1 to 2 ms', costTrap: 'Zero-TTL keys blowing RAM until Redis evicts critical locks.' },
  'inf-queue': { latency: '2 to 5 ms enqueue', costTrap: 'Infinite retries burning worker compute on poison messages.' },
  'inf-storage': { latency: '25 to 120 ms', costTrap: 'Keeping cold exports forever in Standard tier without lifecycle rules.' },
  'inf-iac': { latency: 'Deploy-time only', costTrap: 'Orphaned snapshots and test VPCs left behind after PRs close.' },
};
