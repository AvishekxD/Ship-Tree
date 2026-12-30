# Agent Operating Manual (`agent/README.md`)

Welcome, agent. This folder coordinates work across AI agents and human contributors working on **ShipTree**.

## Quick Orientation Order
1. Read [CONTEXT.md](CONTEXT.md) first (architecture + key files in 30 seconds).
2. Read [TASKS.md](TASKS.md) to pick an unclaimed task or understand current progress.
3. Read [../docs/DESIGN_SYSTEM.md](../docs/DESIGN_SYSTEM.md) before touching ANY UI component or CSS.
4. Read [../docs/SCHEMA_GUIDE.md](../docs/SCHEMA_GUIDE.md) before adding or modifying nodes, edges, phases, roles, or glossary terms.
5. Check [BRAINSTORM.md](BRAINSTORM.md) for vetted expansion ideas and prioritized improvements.

## Non-Negotiable Rules
1. **Vercel Geist Restraint:**
   - Canvas stays `#000000`; surfaces `#0a0a0a` / `#111111` / `#161616`; borders `1px solid #333333` (or `#222222` subtle dividers).
   - No flashy gradients, glowing neon shadows, glassmorphism blobs, or random brand colors.
   - Semantic domain colors appear ONLY as tiny status dots, thin icon accents, or subtle active-path pulses: and MUST degrade cleanly to grayscale when Pure Monochrome mode (`data-mono="true"`) is active.
2. **Fresher-First Clarity:**
   - Every new node MUST include: `plainSummary`, `who`, `whyItMatters`, `fresherMistakes` (at least 2 concrete mistakes), `artifact` (real CLI command / YAML / Slack / PR excerpt), and `fresherEssential` boolean.
   - Zero unexplained acronyms: link or define terms in `src/data/glossary.ts` and `docs/GLOSSARY.md`.
3. **Performance & Motion Discipline:**
   - Only animate GPU-composited properties (`transform`, `opacity`).
   - Respect `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.
   - Avoid unnecessary heavy dependencies (keep bundle fast and lean).
4. **Graph Integrity:**
   - Every edge `from` and `to` MUST reference a valid node ID.
   - Verify TypeScript compilation (`npx tsc --noEmit`) and production build (`npm run build`) before marking any task Done.
5. **Documentation Sync:**
   - Update [TASKS.md](TASKS.md) and [../docs/CHANGELOG.md](../docs/CHANGELOG.md) (plus root `CHANGELOG.md` on releases) in the same change set.
   - Keep `src/data/glossary.ts` and `docs/GLOSSARY.md` aligned.
   - Document any non-trivial architectural shift in `../docs/ARCHITECTURE.md` and `CONTEXT.md`.

## File Ownership Map
See [AGENTS_MAP.md](AGENTS_MAP.md) for specialized agent roles and handoff rules.

## Verification Checklist Before Finishing
- [ ] `npx tsc --noEmit` passes with 0 errors
- [ ] `npm run build` succeeds cleanly
- [ ] No orphan edges or duplicate node IDs (verified by `validateGraphData()` in `src/data/index.ts`)
- [ ] Sidebar, Inspector Drawer, Command Palette (`Ctrl+K`), and all 5 views work cleanly on desktop and mobile widths
- [ ] Keyboard shortcuts (`Esc`, `Ctrl+K`, `F`, `R`, `1-5`) behave correctly and do not fire while typing inside inputs
