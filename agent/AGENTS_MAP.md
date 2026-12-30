# Multi-Agent Roles & Collaboration Map (`agent/AGENTS_MAP.md`)

Because this project teaches how real engineering teams collaborate, we organize agent work the exact same way: clear ownership, small PRs, crisp handoffs.

| Agent Role | Owns | Must Check Before Handoff |
| --- | --- | --- |
| **Content Architect** | `src/data/phases.ts`, `src/data/nodes*.ts`, `src/data/edges.ts`, `src/data/walkthrough.ts`, `src/data/raci.ts` | Zero orphan edges, zero duplicate IDs, realistic artifacts, every fresher mistake is concrete |
| **UI & Motion Engineer** | `src/components/*`, `src/lib/layout.ts`, `src/hooks/*`, `src/index.css` | Vercel Geist 60/30/10 monochrome restraint, 60fps transforms, `<MotionConfig reducedMotion="user">`, `:focus-visible`, responsive widths |
| **Junior UX Reviewer** | `src/data/glossary.ts`, `docs/JUNIOR_GUIDE.md`, jargon audits, `fresherEssential` flags | No unexplained acronym; analogies understandable to a CS freshman; `Fresher Only` mode stays coherent end-to-end |
| **Docs & Release Maintainer** | `README.md`, `CHANGELOG.md`, `docs/*`, `agent/*` | Every new feature or node count change reflected in `CONTEXT.md`, `TASKS.md`, `GLOSSARY.md`, and `CHANGELOG.md` |
| **QA & Build Verifier** | `tsconfig.json`, `vite.config.ts`, manual & automated verification | `npx tsc --noEmit`, `npm run build`, keyboard navigation, native `<dialog>` dismissal, Pure Monochrome toggle check |

## Handoff Protocol
1. Claim a task in `agent/TASKS.md` (`[ ]` → `[-]`).
2. Keep edits strictly scoped to your owned area where possible.
3. Update docs if schema, counts, tokens, or shortcuts changed.
4. Run `npx tsc --noEmit && npm run build`.
5. Mark `[x]` in `agent/TASKS.md` and log the user-facing change in `docs/CHANGELOG.md`.
