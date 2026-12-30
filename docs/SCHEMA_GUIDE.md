# Data Schema Guide (`docs/SCHEMA_GUIDE.md`)

Everything displayed in **ShipTree** is driven from typed TypeScript modules under `src/data/`.

## Adding a New Node

1. Choose the matching phase file (`nodesStrategyDesign.ts`, `nodesOrgCollab.ts`, `nodesGitReview.ts`, `nodesCiCd.ts`, `nodesInfraSre.ts`, or `nodesSecurityGrowth.ts`).
2. Follow the `ProductionNode` contract (`src/types/production.ts`):
   - `id`: kebab-case, globally unique (e.g., `'cicd-canary-rollout'`)
   - `phaseId`: matches one of the 11 phase IDs in `phases.ts`
   - `title`: crisp 2 to 4 word label (e.g., `'Canary Deployment'`)
   - `shortCode`: 3 to 6 char mono code (e.g., `'CANRY'`)
   - `shape`: `'circle' | 'box' | 'pill' | 'diamond'`
   - `icon`: Lucide icon key mapped in `src/lib/icons.ts`
   - `statusTag`: optional short tag (`'Live'`, `'Gate'`, `'Ritual'`, `'Env'`, `'Role'`, `'Loop'`, `'Sec'`)
   - `tagline`: 1-line card summary (≤ 55 chars so graph stays tight)
   - `fresherEssential`: `true` if a Day-1 junior MUST know this step; `false` for advanced/scale practices
   - `column` (optional): `0` or `1` inside wide 2-track phases (e.g., Phase 07 CI/CD)
   - `plainSummary`: plain-English explanation + everyday analogy for freshers
   - `who`: array of role IDs or human labels responsible
   - `juniorTask`: what a junior/fresher typically does here
   - `seniorTask`: what a senior/staff engineer typically does here
   - `whyItMatters`: concrete impact if this step is skipped
   - `fresherMistakes`: 2 to 3 specific beginner pitfalls and fixes
   - `artifact`: `{ label, language, code }`: realistic CLI command, YAML, SQL, Slack message, PR snippet, or JSON
   - `glossaryIds`: optional links to `src/data/glossary.ts`
   - `tools`: real-world industry tools (e.g., `['GitHub Actions', 'ArgoCD', 'LaunchDarkly']`)
3. Connect it in `src/data/edges.ts` with at least one incoming or outgoing edge using `type`: `'flow' | 'gate' | 'review' | 'feedback' | 'escalation' | 'data'`.
4. Run `npx tsc --noEmit && npm run build`. On dev startup, `validateGraphData()` logs any orphan edges or duplicate IDs to the console.

## Adding a Glossary Term
Add to **both** `src/data/glossary.ts` AND `docs/GLOSSARY.md` so the app and repo docs stay synchronized.

## Adding a Walkthrough Step
Append or insert into `src/data/walkthrough.ts` referencing a valid `nodeId`. The Walkthrough View automatically links directly to the graph node and inspector drawer.
