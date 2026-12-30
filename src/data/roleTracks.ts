import type { RoleTrackId } from '../types/production';

export interface RoleTrackMeta {
  id: RoleTrackId;
  label: string;
  shortLabel: string;
  summary: string;
  nodeIds: Set<string>;
}

export const ROLE_TRACKS: RoleTrackMeta[] = [
  {
    id: 'all',
    label: 'All Roles',
    shortLabel: 'All',
    summary: 'Show every engineering, product, security, and operations step.',
    nodeIds: new Set(),
  },
  {
    id: 'fe',
    label: 'Junior Frontend',
    shortLabel: 'Jr FE',
    summary: 'Figma tokens, accessible UI, local git, PR reviews, previews, Playwright, analytics.',
    nodeIds: new Set([
      'strat-prd', 'des-designer', 'des-tokens', 'des-proto', 'des-a11y', 'des-handoff', 'des-qa-gate',
      'org-fe', 'col-sprint', 'col-standup', 'col-async', 'col-api-sync', 'col-demo-retro',
      'git-ticket', 'git-local-env', 'git-branching', 'git-feature-flag', 'git-code-tests', 'git-hooks', 'git-commit', 'git-rebase', 'git-push', 'git-draft-pr',
      'rev-template', 'rev-ci-gate', 'rev-peer', 'rev-checklist', 'rev-changes', 'rev-lgtm-gate', 'rev-merge',
      'cicd-lint-type', 'cicd-unit', 'cicd-build', 'cicd-preview', 'cicd-e2e',
      'inf-dns-cdn', 'sre-logs', 'gro-analytics', 'gro-ab', 'gro-changelog',
    ]),
  },
  {
    id: 'be',
    label: 'Junior Backend',
    shortLabel: 'Jr BE',
    summary: 'API contracts, DB schemas, Expand-Contract migrations, Redis, queues, AuthZ, CI, logs.',
    nodeIds: new Set([
      'strat-prd', 'strat-rfc', 'org-be', 'col-sprint', 'col-standup', 'col-api-sync', 'col-async',
      'git-ticket', 'git-local-env', 'git-branching', 'git-feature-flag', 'git-code-tests', 'git-hooks', 'git-commit', 'git-rebase', 'git-push', 'git-draft-pr',
      'rev-template', 'rev-codeowners', 'rev-ci-gate', 'rev-peer', 'rev-checklist', 'rev-lgtm-gate', 'rev-merge',
      'cicd-unit', 'cicd-integration', 'cicd-contract', 'cicd-sast', 'cicd-build', 'cicd-staging', 'cicd-canary',
      'inf-gateway', 'inf-auth', 'inf-compute', 'inf-services', 'inf-db', 'inf-migration', 'inf-cache', 'inf-queue',
      'sre-logs', 'sre-metrics', 'sre-traces', 'sre-oncall', 'sec-rbac', 'gro-bug-triage',
    ]),
  },
  {
    id: 'sre',
    label: 'SRE / DevOps Intern',
    shortLabel: 'SRE',
    summary: 'CI/CD runners, containers, Terraform IaC, SLOs, alerts, war rooms, rollbacks, DR drills.',
    nodeIds: new Set([
      'org-platform', 'org-sre', 'col-arb', 'col-dep-gate', 'git-local-env',
      'rev-codeowners', 'rev-ci-gate', 'rev-merge-queue',
      'cicd-trigger', 'cicd-install', 'cicd-build', 'cicd-sign', 'cicd-preview', 'cicd-staging', 'cicd-dast', 'cicd-approval', 'cicd-canary', 'cicd-bluegreen', 'cicd-rollback',
      'inf-dns-cdn', 'inf-waf', 'inf-gateway', 'inf-compute', 'inf-db', 'inf-migration', 'inf-iac',
      'sre-logs', 'sre-metrics', 'sre-traces', 'sre-slo', 'sre-alert', 'sre-oncall', 'sre-triage', 'sre-warroom', 'sre-mitigate', 'sre-status', 'sre-postmortem',
      'sec-rbac', 'sec-keys', 'sec-dr', 'gro-finops',
    ]),
  },
  {
    id: 'qa',
    label: 'QA / SDET Engineer',
    shortLabel: 'QA',
    summary: 'Acceptance criteria, usability, unit/integration/contract/E2E/load tests, staging & triage.',
    nodeIds: new Set([
      'strat-prd', 'strat-gate', 'des-proto', 'des-usability', 'des-a11y', 'des-qa-gate',
      'org-qa', 'col-refine', 'col-api-sync', 'col-demo-retro',
      'git-code-tests', 'rev-ci-gate', 'rev-checklist',
      'cicd-unit', 'cicd-integration', 'cicd-contract', 'cicd-preview', 'cicd-staging', 'cicd-e2e', 'cicd-dast',
      'sre-logs', 'sre-triage', 'gro-support-t2', 'gro-bug-triage', 'ai-evals',
    ]),
  },
  {
    id: 'designer',
    label: 'Product Designer',
    shortLabel: 'Design',
    summary: 'Customer signals, user research, PRD, Figma tokens, prototypes, WCAG audits & Design QA.',
    nodeIds: new Set([
      'strat-signal', 'strat-pm', 'strat-research', 'strat-prd', 'strat-gate',
      'des-designer', 'des-tokens', 'des-proto', 'des-usability', 'des-crit', 'des-a11y', 'des-handoff', 'des-qa-gate',
      'col-sprint', 'col-standup', 'col-async', 'col-demo-retro',
      'cicd-preview', 'gro-changelog', 'gro-analytics', 'gro-ab', 'gro-support-t1',
    ]),
  },
  {
    id: 'ai',
    label: 'AI-Native Engineer',
    shortLabel: 'AI Eng',
    summary: 'Specs, guardrails, sandboxes, coding agents, evals, slopsquat scans, human review & telemetry.',
    nodeIds: new Set([
      'strat-prd', 'strat-rfc', 'git-ticket', 'git-branching', 'git-feature-flag', 'git-code-tests', 'git-hooks', 'git-draft-pr',
      'rev-template', 'rev-ci-gate', 'rev-peer', 'rev-checklist', 'rev-merge-queue',
      'cicd-lint-type', 'cicd-unit', 'cicd-sast', 'cicd-sca', 'cicd-e2e', 'cicd-rollback',
      'ai-spec', 'ai-guardrails', 'ai-agent', 'ai-sandbox', 'ai-evals', 'ai-sec-scan', 'ai-diff-check', 'ai-human-review', 'ai-telemetry',
      'gro-debt', 'gro-finops',
    ]),
  },
];

export const ROLE_TRACK_MAP = Object.fromEntries(
  ROLE_TRACKS.map((r) => [r.id, r])
) as Record<RoleTrackId, RoleTrackMeta>;
