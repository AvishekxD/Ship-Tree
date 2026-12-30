export type PacketTraceId = 'idea' | 'pr' | 'sev1';

export interface PacketStep {
  nodeId: string;
  caption: string;
}

export interface PacketTrace {
  id: PacketTraceId;
  label: string;
  shortLabel: string;
  accent: string;
  description: string;
  steps: PacketStep[];
}

export const PACKET_TRACES: PacketTrace[] = [
  {
    id: 'idea',
    label: 'Idea to Release',
    shortLabel: 'Idea',
    accent: '#22c55e',
    description: 'Watch a customer problem travel through product, design, code, CI/CD, and live analytics.',
    steps: [
      { nodeId: 'strat-signal', caption: 'Support tickets and user feedback reveal a real checkout friction point.' },
      { nodeId: 'strat-prd', caption: 'PM drafts a clear PRD with goals, non-goals, and success metrics.' },
      { nodeId: 'des-proto', caption: 'Designer prototypes the flow and tests it with real customers.' },
      { nodeId: 'strat-rfc', caption: 'Tech Lead writes a short RFC outlining API contracts and risks.' },
      { nodeId: 'col-sprint', caption: 'Squad pulls the sized ticket into the sprint backlog.' },
      { nodeId: 'git-branching', caption: 'Engineer creates a short-lived feature branch behind a flag.' },
      { nodeId: 'rev-lgtm-gate', caption: 'Peer approves the PR after green CI checks and security scans.' },
      { nodeId: 'cicd-canary', caption: 'Pipeline rolls out to 5% of real traffic and watches error rates.' },
      { nodeId: 'gro-analytics', caption: 'Team confirms adoption and conversion improved before shipping 100%.' },
    ],
  },
  {
    id: 'pr',
    label: 'PR Commit Journey',
    shortLabel: 'PR Commit',
    accent: '#3b82f6',
    description: 'Trace one git push from local pre-commit hooks through automated gates and production deploy.',
    steps: [
      { nodeId: 'git-hooks', caption: 'Husky runs lint-staged and fast unit checks before git commit finishes.' },
      { nodeId: 'git-push', caption: 'Commit pushes to origin and triggers the CI workflow.' },
      { nodeId: 'rev-ci-gate', caption: 'Branch protection blocks merging until required checks turn green.' },
      { nodeId: 'cicd-lint-type', caption: 'TypeScript strict check and Biome verify types and formatting.' },
      { nodeId: 'cicd-sast', caption: 'Static analysis scans the diff for secrets, SQLi, and XSS.' },
      { nodeId: 'cicd-build', caption: 'Immutable container or static bundle is built and checksummed.' },
      { nodeId: 'cicd-e2e', caption: 'Playwright clicks through critical user journeys against staging.' },
      { nodeId: 'rev-merge-queue', caption: 'Merge queue re-verifies against latest main and lands cleanly.' },
      { nodeId: 'cicd-bluegreen', caption: 'Traffic shifts smoothly to the new healthy release fleet.' },
    ],
  },
  {
    id: 'sev1',
    label: 'SEV-1 Alert Flow',
    shortLabel: 'SEV-1',
    accent: '#ef4444',
    description: 'Follow how an automated production outage alert triggers paging, war room, rollback, and learning.',
    steps: [
      { nodeId: 'sre-metrics', caption: 'Checkout 5xx error ratio jumps past 2% over a 5-minute window.' },
      { nodeId: 'sre-slo', caption: 'Error budget burn rate crosses 14.4x threshold.' },
      { nodeId: 'sre-alert', caption: 'Alertmanager fires a high-urgency page to the on-call rotation.' },
      { nodeId: 'sre-oncall', caption: 'On-call engineer acknowledges within 5 minutes and opens runbook.' },
      { nodeId: 'sre-warroom', caption: 'Incident commander declares SEV-1 and assigns comms + ops leads.' },
      { nodeId: 'cicd-rollback', caption: 'Team immediately flips feature flag off and rolls back last deploy.' },
      { nodeId: 'sre-status', caption: 'Status page notifies customers honestly that recovery is underway.' },
      { nodeId: 'sre-mitigate', caption: 'Error rate drops back to 0.05%; service stabilizes and alert resolves.' },
      { nodeId: 'sre-postmortem', caption: 'Blameless post-mortem documents root cause and preventive action items.' },
    ],
  },
];

export const PACKET_TRACE_MAP = Object.fromEntries(
  PACKET_TRACES.map((t) => [t.id, t])
) as Record<PacketTraceId, PacketTrace>;
