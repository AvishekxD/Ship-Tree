import type { CompanySize, ProductionNode, SizeVerdict } from '../types/production';

const ENTERPRISE_ONLY_IDS = new Set([
  'strat-cpo',
  'col-arb',
  'rev-merge-queue',
  'cicd-sign',
  'cicd-approval',
  'sec-pentest',
  'sec-compliance',
  'sec-audit',
  'sec-dr',
  'ai-diff-check',
  'gro-sunset',
]);

const SCALEUP_RECOMMENDED_IDS = new Set([
  'strat-okrs',
  'strat-research',
  'des-usability',
  'des-crit',
  'org-mobile',
  'org-platform',
  'org-data',
  'col-refine',
  'col-dep-gate',
  'rev-senior',
  'cicd-integration',
  'cicd-contract',
  'cicd-sca',
  'cicd-dast',
  'cicd-bluegreen',
  'inf-waf',
  'inf-cache',
  'inf-queue',
  'inf-storage',
  'inf-iac',
  'sre-traces',
  'sre-status',
  'sec-threat',
  'sec-renovate',
  'gro-ab',
  'gro-support-t2',
  'gro-finops',
  'ai-evals',
  'ai-telemetry',
]);

/**
 * Classifies how critical a production node is for a given company stage.
 * Teaches juniors real-world judgment instead of cargo-culting enterprise rituals at a 5-person startup.
 */
export function getSizeVerdict(node: ProductionNode, size: CompanySize): SizeVerdict | null {
  if (size === 'all') return null;

  if (size === 'enterprise') {
    return 'required';
  }

  if (size === 'scaleup') {
    if (ENTERPRISE_ONLY_IDS.has(node.id)) return 'recommended';
    return 'required';
  }

  // Startup (3 to 15 devs): lean core backbone only
  if (ENTERPRISE_ONLY_IDS.has(node.id)) return 'optional';
  if (SCALEUP_RECOMMENDED_IDS.has(node.id)) return 'recommended';
  return node.fresherEssential ? 'required' : 'recommended';
}

export const SIZE_META: Record<Exclude<CompanySize, 'all'>, { label: string; team: string; note: string }> = {
  startup: {
    label: 'Startup',
    team: '3 to 15 devs',
    note: 'Ship fast with tiny PRs, CI checks, flags, backups, and monitoring. Skip heavy boards.',
  },
  scaleup: {
    label: 'Scale-up',
    team: '20 to 200 devs',
    note: 'Add CODEOWNERS, staging E2E, SLOs, IaC, RBAC, and dedicated Platform/SRE support.',
  },
  enterprise: {
    label: 'Enterprise',
    team: '500+ devs',
    note: 'Full governance: Merge Queues, SLSA signing, SOC2 audits, ARB, DR drills, and FinOps.',
  },
};
