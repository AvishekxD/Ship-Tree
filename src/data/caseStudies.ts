import type { CaseStudyId } from '../types/production';

export interface CaseStudyPreset {
  id: CaseStudyId;
  label: string;
  shortLabel: string;
  scale: string;
  stack: string;
  summary: string;
  nodeIds: Set<string>;
}

export const CASE_STUDIES: CaseStudyPreset[] = [
  {
    id: 'none',
    label: 'All Blueprint',
    shortLabel: 'Off',
    scale: 'Full A to Z',
    stack: 'Everything',
    summary: 'Show the complete 126-node production blueprint without highlighting a specific archetype.',
    nodeIds: new Set(),
  },
  {
    id: 'indie',
    label: 'Solo Indie SaaS',
    shortLabel: 'Indie',
    scale: '1 dev',
    stack: 'Next.js · Supabase · Vercel · Sentry',
    summary: 'Ship daily with zero bureaucracy: skip CAB, K8s, and big org ceremonies. Focus on paying users and backups.',
    nodeIds: new Set([
      'strat-signal', 'strat-prd', 'des-proto', 'git-ticket', 'git-branching', 'git-code-tests',
      'git-commit', 'git-push', 'cicd-lint-type', 'cicd-build', 'cicd-preview', 'inf-dns-cdn',
      'inf-auth', 'inf-db', 'inf-storage', 'sre-logs', 'sre-alert', 'sec-keys', 'gro-changelog',
      'gro-analytics', 'gro-support-t1', 'ai-spec', 'ai-agent', 'ai-human-review',
    ]),
  },
  {
    id: 'yc',
    label: 'Early YC Team',
    shortLabel: 'YC Team',
    scale: '5 to 12 devs',
    stack: 'React · Node/Go · Postgres · GitHub Actions',
    summary: 'Add peer PR review, staging smoke tests, feature flags, Redis, and on-call alerts while keeping velocity high.',
    nodeIds: new Set([
      'strat-signal', 'strat-pm', 'strat-prd', 'strat-rfc', 'des-designer', 'des-tokens', 'des-proto',
      'org-fe', 'org-be', 'col-sprint', 'col-standup', 'col-api-sync', 'git-ticket', 'git-branching',
      'git-feature-flag', 'git-code-tests', 'git-hooks', 'git-push', 'git-draft-pr', 'rev-template',
      'rev-ci-gate', 'rev-peer', 'rev-lgtm-gate', 'rev-merge', 'cicd-trigger', 'cicd-lint-type',
      'cicd-unit', 'cicd-integration', 'cicd-sast', 'cicd-build', 'cicd-preview', 'cicd-staging',
      'cicd-e2e', 'cicd-rollback', 'inf-dns-cdn', 'inf-auth', 'inf-compute', 'inf-db', 'inf-migration',
      'inf-cache', 'sre-logs', 'sre-metrics', 'sre-alert', 'sre-oncall', 'sre-postmortem', 'sec-keys',
      'gro-analytics', 'gro-ab', 'gro-bug-triage', 'ai-spec', 'ai-agent', 'ai-evals', 'ai-human-review',
    ]),
  },
  {
    id: 'payments',
    label: 'High-Scale Payments',
    shortLabel: 'Fintech',
    scale: '100 to 400 devs',
    stack: 'Go/Java · Kafka · Postgres · Terraform · SOC2',
    summary: 'Zero-downtime migrations, strict threat modeling, dual approvals, SLSA signing, audit logs, and idempotency rule every deploy.',
    nodeIds: new Set([
      'strat-rfc', 'strat-gate', 'org-em', 'org-staff', 'org-be', 'org-platform', 'org-sre', 'org-appsec',
      'col-arb', 'col-dep-gate', 'git-feature-flag', 'rev-codeowners', 'rev-senior', 'rev-checklist',
      'rev-lgtm-gate', 'rev-merge-queue', 'cicd-contract', 'cicd-sast', 'cicd-sca', 'cicd-sign',
      'cicd-staging', 'cicd-dast', 'cicd-approval', 'cicd-canary', 'cicd-bluegreen', 'cicd-rollback',
      'inf-waf', 'inf-gateway', 'inf-auth', 'inf-services', 'inf-db', 'inf-migration', 'inf-queue',
      'inf-iac', 'sre-logs', 'sre-metrics', 'sre-traces', 'sre-slo', 'sre-alert', 'sre-oncall',
      'sre-warroom', 'sre-status', 'sre-postmortem', 'sec-threat', 'sec-rbac', 'sec-keys', 'sec-renovate',
      'sec-pentest', 'sec-compliance', 'sec-audit', 'sec-dr', 'ai-guardrails', 'ai-sandbox', 'ai-sec-scan',
    ]),
  },
  {
    id: 'hyperscale',
    label: 'Hyper-Scale Cloud',
    shortLabel: 'Cloud',
    scale: '1,000+ devs',
    stack: 'Multi-region K8s · OTel · FinOps · AI Eval Loops',
    summary: 'Every single governance, merge-queue, SLSA, canary, FinOps, DR drill, and AI agent telemetry guardrail runs continuously.',
    nodeIds: new Set([
      'strat-ceo', 'strat-cpo', 'strat-okrs', 'strat-rfc', 'org-cto', 'org-em', 'org-staff', 'org-platform',
      'org-sre', 'org-data', 'org-appsec', 'col-arb', 'col-dep-gate', 'rev-codeowners', 'rev-merge-queue',
      'cicd-install', 'cicd-contract', 'cicd-sast', 'cicd-sca', 'cicd-sign', 'cicd-canary', 'cicd-bluegreen',
      'cicd-rollback', 'inf-dns-cdn', 'inf-waf', 'inf-gateway', 'inf-compute', 'inf-services', 'inf-db',
      'inf-migration', 'inf-cache', 'inf-queue', 'inf-storage', 'inf-iac', 'sre-logs', 'sre-metrics',
      'sre-traces', 'sre-slo', 'sre-alert', 'sre-oncall', 'sre-warroom', 'sre-mitigate', 'sre-status',
      'sre-postmortem', 'sec-threat', 'sec-rbac', 'sec-keys', 'sec-compliance', 'sec-audit', 'sec-dr',
      'gro-finops', 'gro-sunset', 'ai-spec', 'ai-guardrails', 'ai-agent', 'ai-sandbox', 'ai-evals',
      'ai-sec-scan', 'ai-diff-check', 'ai-human-review', 'ai-telemetry',
    ]),
  },
];

export const CASE_STUDY_MAP = Object.fromEntries(
  CASE_STUDIES.map((c) => [c.id, c])
) as Record<CaseStudyId, CaseStudyPreset>;
