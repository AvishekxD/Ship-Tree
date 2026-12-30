import type { ProductionEdge } from '../types/production';

export const EDGES: ProductionEdge[] = [
  // Phase 01: Strategy
  { id: 'e-s1', from: 'strat-signal', to: 'strat-pm', type: 'flow' },
  { id: 'e-s2', from: 'strat-ceo', to: 'strat-cpo', type: 'flow' },
  { id: 'e-s3', from: 'strat-ceo', to: 'strat-okrs', type: 'flow' },
  { id: 'e-s4', from: 'strat-cpo', to: 'strat-okrs', type: 'flow' },
  { id: 'e-s5', from: 'strat-pm', to: 'strat-research', type: 'flow' },
  { id: 'e-s6', from: 'strat-okrs', to: 'strat-backlog', type: 'flow' },
  { id: 'e-s7', from: 'strat-research', to: 'strat-prd', type: 'flow' },
  { id: 'e-s8', from: 'strat-prd', to: 'strat-backlog', type: 'flow' },
  { id: 'e-s9', from: 'strat-prd', to: 'strat-rfc', type: 'flow' },
  { id: 'e-s10', from: 'strat-backlog', to: 'strat-gate', type: 'gate' },
  { id: 'e-s11', from: 'strat-rfc', to: 'strat-gate', type: 'gate' },

  // Cross-phase 01 -> 02 & 03 & 04 & 10
  { id: 'e-x1', from: 'strat-prd', to: 'des-designer', type: 'flow', label: 'brief' },
  { id: 'e-x2', from: 'strat-gate', to: 'des-proto', type: 'gate' },
  { id: 'e-x3', from: 'strat-ceo', to: 'org-cto', type: 'flow' },
  { id: 'e-x4', from: 'strat-rfc', to: 'col-arb', type: 'review' },
  { id: 'e-x5', from: 'strat-rfc', to: 'sec-threat', type: 'data' },

  // Phase 02: Design
  { id: 'e-d1', from: 'des-designer', to: 'des-tokens', type: 'flow' },
  { id: 'e-d2', from: 'des-designer', to: 'des-proto', type: 'flow' },
  { id: 'e-d3', from: 'des-tokens', to: 'des-proto', type: 'data' },
  { id: 'e-d4', from: 'des-proto', to: 'des-usability', type: 'flow' },
  { id: 'e-d5', from: 'des-usability', to: 'des-crit', type: 'review' },
  { id: 'e-d6', from: 'des-crit', to: 'des-a11y', type: 'gate' },
  { id: 'e-d7', from: 'des-a11y', to: 'des-handoff', type: 'flow' },
  { id: 'e-d8', from: 'des-handoff', to: 'des-qa-gate', type: 'gate' },

  // Cross-phase 02 -> 03 & 04
  { id: 'e-x6', from: 'des-handoff', to: 'org-fe', type: 'flow', label: 'specs' },
  { id: 'e-x7', from: 'des-handoff', to: 'org-mobile', type: 'flow' },
  { id: 'e-x8', from: 'des-qa-gate', to: 'col-sprint', type: 'gate' },

  // Phase 03: Org & Teams
  { id: 'e-o1', from: 'org-cto', to: 'org-em', type: 'flow' },
  { id: 'e-o2', from: 'org-cto', to: 'org-staff', type: 'flow' },
  { id: 'e-o3', from: 'org-em', to: 'org-squad', type: 'flow' },
  { id: 'e-o4', from: 'org-staff', to: 'org-squad', type: 'review' },
  { id: 'e-o5', from: 'org-squad', to: 'org-fe', type: 'flow' },
  { id: 'e-o6', from: 'org-squad', to: 'org-be', type: 'flow' },
  { id: 'e-o7', from: 'org-squad', to: 'org-mobile', type: 'flow' },
  { id: 'e-o8', from: 'org-squad', to: 'org-qa', type: 'flow' },
  { id: 'e-o9', from: 'org-cto', to: 'org-platform', type: 'flow' },
  { id: 'e-o10', from: 'org-platform', to: 'org-sre', type: 'flow' },
  { id: 'e-o11', from: 'org-be', to: 'org-data', type: 'data' },
  { id: 'e-o12', from: 'org-cto', to: 'org-appsec', type: 'flow' },

  // Cross-phase 03 -> 04
  { id: 'e-x9', from: 'org-squad', to: 'col-sprint', type: 'flow', label: 'commits' },
  { id: 'e-x10', from: 'org-staff', to: 'col-arb', type: 'review' },
  { id: 'e-x11', from: 'org-fe', to: 'col-api-sync', type: 'flow' },
  { id: 'e-x12', from: 'org-be', to: 'col-api-sync', type: 'flow' },

  // Phase 04: Collaboration
  { id: 'e-c1', from: 'col-sprint', to: 'col-refine', type: 'flow' },
  { id: 'e-c2', from: 'col-refine', to: 'col-standup', type: 'flow' },
  { id: 'e-c3', from: 'col-standup', to: 'col-pair', type: 'flow' },
  { id: 'e-c4', from: 'col-arb', to: 'col-dep-gate', type: 'gate' },
  { id: 'e-c5', from: 'col-async', to: 'col-api-sync', type: 'flow' },
  { id: 'e-c6', from: 'col-api-sync', to: 'col-dep-gate', type: 'gate' },
  { id: 'e-c7', from: 'col-dep-gate', to: 'col-demo-retro', type: 'flow' },
  { id: 'e-c8', from: 'col-pair', to: 'col-async', type: 'flow' },
  { id: 'e-c9', from: 'col-demo-retro', to: 'col-sprint', type: 'feedback' },

  // Cross-phase 04 -> 05
  { id: 'e-x13', from: 'col-sprint', to: 'git-ticket', type: 'flow', label: 'ticket' },
  { id: 'e-x14', from: 'col-api-sync', to: 'git-code-tests', type: 'data' },

  // Phase 05: Local Dev & Git
  { id: 'e-g1', from: 'git-ticket', to: 'git-local-env', type: 'flow' },
  { id: 'e-g2', from: 'git-local-env', to: 'git-branching', type: 'flow' },
  { id: 'e-g3', from: 'git-branching', to: 'git-feature-flag', type: 'flow' },
  { id: 'e-g4', from: 'git-feature-flag', to: 'git-code-tests', type: 'flow' },
  { id: 'e-g5', from: 'git-code-tests', to: 'git-hooks', type: 'gate' },
  { id: 'e-g6', from: 'git-hooks', to: 'git-commit', type: 'flow' },
  { id: 'e-g7', from: 'git-commit', to: 'git-rebase', type: 'flow' },
  { id: 'e-g8', from: 'git-rebase', to: 'git-push', type: 'flow' },
  { id: 'e-g9', from: 'git-push', to: 'git-draft-pr', type: 'flow' },

  // Cross-phase 05 -> 06
  { id: 'e-x15', from: 'git-draft-pr', to: 'rev-template', type: 'flow', label: 'open PR' },

  // Phase 06: Code Review & PR Lifecycle
  { id: 'e-r1', from: 'rev-template', to: 'rev-codeowners', type: 'flow' },
  { id: 'e-r2', from: 'rev-codeowners', to: 'rev-ci-gate', type: 'gate' },
  { id: 'e-r3', from: 'rev-ci-gate', to: 'rev-peer', type: 'flow' },
  { id: 'e-r4', from: 'rev-ci-gate', to: 'rev-senior', type: 'review' },
  { id: 'e-r5', from: 'rev-peer', to: 'rev-checklist', type: 'review' },
  { id: 'e-r6', from: 'rev-senior', to: 'rev-checklist', type: 'review' },
  { id: 'e-r7', from: 'rev-checklist', to: 'rev-changes', type: 'review' },
  { id: 'e-r8', from: 'rev-changes', to: 'rev-peer', type: 'feedback' },
  { id: 'e-r9', from: 'rev-checklist', to: 'rev-lgtm-gate', type: 'gate' },
  { id: 'e-r10', from: 'rev-lgtm-gate', to: 'rev-merge-queue', type: 'flow' },
  { id: 'e-r11', from: 'rev-merge-queue', to: 'rev-merge', type: 'flow' },

  // Cross-phase 06 -> 07
  { id: 'e-x16', from: 'rev-ci-gate', to: 'cicd-trigger', type: 'data', label: 'PR checks' },
  { id: 'e-x17', from: 'rev-merge', to: 'cicd-trigger', type: 'flow', label: 'merge main' },
  { id: 'e-x18', from: 'cicd-preview', to: 'des-qa-gate', type: 'feedback' },

  // Phase 07: Full CI/CD Pipeline
  { id: 'e-ci1', from: 'cicd-trigger', to: 'cicd-install', type: 'flow' },
  { id: 'e-ci2', from: 'cicd-install', to: 'cicd-lint-type', type: 'flow' },
  { id: 'e-ci3', from: 'cicd-lint-type', to: 'cicd-unit', type: 'flow' },
  { id: 'e-ci4', from: 'cicd-unit', to: 'cicd-integration', type: 'flow' },
  { id: 'e-ci5', from: 'cicd-integration', to: 'cicd-contract', type: 'flow' },
  { id: 'e-ci6', from: 'cicd-contract', to: 'cicd-sast', type: 'gate' },
  { id: 'e-ci7', from: 'cicd-sast', to: 'cicd-sca', type: 'gate' },
  { id: 'e-ci8', from: 'cicd-sca', to: 'cicd-build', type: 'flow' },
  { id: 'e-ci9', from: 'cicd-build', to: 'cicd-sign', type: 'flow' },
  { id: 'e-ci10', from: 'cicd-build', to: 'cicd-preview', type: 'flow' },
  { id: 'e-ci11', from: 'cicd-sign', to: 'cicd-staging', type: 'flow' },
  { id: 'e-ci12', from: 'cicd-staging', to: 'cicd-e2e', type: 'flow' },
  { id: 'e-ci13', from: 'cicd-e2e', to: 'cicd-dast', type: 'flow' },
  { id: 'e-ci14', from: 'cicd-dast', to: 'cicd-approval', type: 'gate' },
  { id: 'e-ci15', from: 'cicd-approval', to: 'cicd-canary', type: 'flow' },
  { id: 'e-ci16', from: 'cicd-canary', to: 'cicd-bluegreen', type: 'flow' },
  { id: 'e-ci17', from: 'cicd-bluegreen', to: 'cicd-rollback', type: 'gate' },

  // Cross-phase 07 -> 08 & 09
  { id: 'e-x19', from: 'cicd-rollback', to: 'inf-dns-cdn', type: 'flow', label: 'promote' },
  { id: 'e-x20', from: 'cicd-rollback', to: 'inf-compute', type: 'flow' },
  { id: 'e-x21', from: 'cicd-canary', to: 'sre-metrics', type: 'data' },

  // Phase 08: Production Infra & Data
  { id: 'e-i1', from: 'inf-dns-cdn', to: 'inf-waf', type: 'flow' },
  { id: 'e-i2', from: 'inf-waf', to: 'inf-gateway', type: 'gate' },
  { id: 'e-i3', from: 'inf-gateway', to: 'inf-auth', type: 'gate' },
  { id: 'e-i4', from: 'inf-auth', to: 'inf-compute', type: 'flow' },
  { id: 'e-i5', from: 'inf-compute', to: 'inf-services', type: 'flow' },
  { id: 'e-i6', from: 'inf-services', to: 'inf-db', type: 'data' },
  { id: 'e-i7', from: 'inf-db', to: 'inf-migration', type: 'gate' },
  { id: 'e-i8', from: 'inf-services', to: 'inf-cache', type: 'data' },
  { id: 'e-i9', from: 'inf-services', to: 'inf-queue', type: 'data' },
  { id: 'e-i10', from: 'inf-services', to: 'inf-storage', type: 'data' },
  { id: 'e-i11', from: 'inf-iac', to: 'inf-compute', type: 'data' },
  { id: 'e-i12', from: 'inf-iac', to: 'inf-db', type: 'data' },

  // Cross-phase 08 -> 09 & 10
  { id: 'e-x22', from: 'inf-services', to: 'sre-logs', type: 'data', label: 'OTel' },
  { id: 'e-x23', from: 'inf-services', to: 'sre-metrics', type: 'data' },
  { id: 'e-x24', from: 'inf-gateway', to: 'sre-traces', type: 'data' },
  { id: 'e-x25', from: 'inf-iac', to: 'sec-keys', type: 'data' },

  // Phase 09: Observability, SRE & Incidents
  { id: 'e-sr1', from: 'sre-logs', to: 'sre-slo', type: 'data' },
  { id: 'e-sr2', from: 'sre-metrics', to: 'sre-slo', type: 'data' },
  { id: 'e-sr3', from: 'sre-traces', to: 'sre-slo', type: 'data' },
  { id: 'e-sr4', from: 'sre-slo', to: 'sre-alert', type: 'flow' },
  { id: 'e-sr5', from: 'sre-alert', to: 'sre-oncall', type: 'escalation' },
  { id: 'e-sr6', from: 'sre-oncall', to: 'sre-triage', type: 'gate' },
  { id: 'e-sr7', from: 'sre-triage', to: 'sre-warroom', type: 'escalation' },
  { id: 'e-sr8', from: 'sre-warroom', to: 'sre-mitigate', type: 'flow' },
  { id: 'e-sr9', from: 'sre-warroom', to: 'sre-status', type: 'flow' },
  { id: 'e-sr10', from: 'sre-mitigate', to: 'sre-postmortem', type: 'flow' },
  { id: 'e-sr11', from: 'sre-mitigate', to: 'cicd-rollback', type: 'feedback' },

  // Cross-phase 09 -> 10 & 11
  { id: 'e-x26', from: 'sre-logs', to: 'sec-audit', type: 'data' },
  { id: 'e-x27', from: 'sre-postmortem', to: 'gro-debt', type: 'feedback', label: 'fixes' },
  { id: 'e-x28', from: 'sre-slo', to: 'gro-analytics', type: 'data' },

  // Phase 10: Security, Compliance & DR
  { id: 'e-sc1', from: 'sec-threat', to: 'sec-rbac', type: 'gate' },
  { id: 'e-sc2', from: 'sec-rbac', to: 'sec-keys', type: 'flow' },
  { id: 'e-sc3', from: 'sec-keys', to: 'sec-renovate', type: 'flow' },
  { id: 'e-sc4', from: 'sec-renovate', to: 'sec-pentest', type: 'flow' },
  { id: 'e-sc5', from: 'sec-pentest', to: 'sec-compliance', type: 'gate' },
  { id: 'e-sc6', from: 'sec-compliance', to: 'sec-audit', type: 'flow' },
  { id: 'e-sc7', from: 'sec-audit', to: 'sec-dr', type: 'gate' },

  // Cross-phase 10 -> 11 & feedback
  { id: 'e-x29', from: 'sec-renovate', to: 'git-draft-pr', type: 'feedback' },
  { id: 'e-x30', from: 'sec-compliance', to: 'gro-changelog', type: 'data' },

  // Phase 11: Post-Release & Feedback Loop
  { id: 'e-gr1', from: 'gro-changelog', to: 'gro-analytics', type: 'flow' },
  { id: 'e-gr2', from: 'gro-analytics', to: 'gro-ab', type: 'flow' },
  { id: 'e-gr3', from: 'gro-support-t1', to: 'gro-support-t2', type: 'escalation' },
  { id: 'e-gr4', from: 'gro-support-t2', to: 'gro-bug-triage', type: 'escalation' },
  { id: 'e-gr5', from: 'gro-bug-triage', to: 'gro-debt', type: 'flow' },
  { id: 'e-gr6', from: 'gro-ab', to: 'gro-sunset', type: 'flow' },
  { id: 'e-gr7', from: 'gro-debt', to: 'gro-finops', type: 'flow' },
  { id: 'e-gr8', from: 'gro-finops', to: 'gro-sunset', type: 'flow' },

  // Grand A to Z Feedback Loops closing the circle back to Phase 01
  { id: 'e-loop1', from: 'gro-analytics', to: 'strat-signal', type: 'feedback', label: 'A to Z loop' },
  { id: 'e-loop2', from: 'gro-support-t1', to: 'strat-research', type: 'feedback' },
  { id: 'e-loop3', from: 'gro-bug-triage', to: 'strat-backlog', type: 'feedback' },

  // Phase 12: AI Coding Agents in Production
  { id: 'e-ai0', from: 'gro-debt', to: 'ai-spec', type: 'flow', label: 'agent task' },
  { id: 'e-ai1', from: 'ai-spec', to: 'ai-guardrails', type: 'flow' },
  { id: 'e-ai2', from: 'ai-guardrails', to: 'ai-agent', type: 'gate' },
  { id: 'e-ai3', from: 'ai-agent', to: 'ai-sandbox', type: 'flow' },
  { id: 'e-ai4', from: 'ai-sandbox', to: 'ai-evals', type: 'flow' },
  { id: 'e-ai5', from: 'ai-evals', to: 'ai-sec-scan', type: 'gate' },
  { id: 'e-ai6', from: 'ai-sec-scan', to: 'ai-diff-check', type: 'gate' },
  { id: 'e-ai7', from: 'ai-diff-check', to: 'ai-human-review', type: 'review' },
  { id: 'e-ai8', from: 'ai-human-review', to: 'ai-telemetry', type: 'flow' },
  { id: 'e-ai9', from: 'ai-human-review', to: 'rev-merge-queue', type: 'feedback' },
  { id: 'e-ai10', from: 'ai-telemetry', to: 'ai-spec', type: 'feedback' },
];
