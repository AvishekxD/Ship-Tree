# Task Tracker (`agent/TASKS.md`)

Living board for tracking build, content, UX, and documentation tasks. Move items between sections as work completes.

## Legend
- `[x]` Done
- `[-]` In Progress
- `[ ]` Planned / Next
- `[?]` Brainstorm / Icebox (see [BRAINSTORM.md](BRAINSTORM.md))

---

## v0.1.0: Core A to Z Production Blueprint (Current Milestone)
- [x] Consult modern web guidance (native `<dialog>`, light dismiss, scroll containment, dark mode, scrollbars, accessibility)
- [x] Create multi-README documentation hub under `docs/` and `agent/`
- [x] Scaffold Vite 6 + React 19 + TypeScript 5 + Tailwind CSS v4 + Framer Motion 12 + Lucide React + Geist fonts
- [x] Implement Vercel Geist design tokens (`#000000` void, `1px #333333` grids, `#FFFFFF` inverted CTA, Pure Monochrome toggle)
- [x] Author 11 A to Z phases (Strategy → Design → Org/Roles → Collab → Git → PR Review → Full CI/CD → Infra/Data → Observability/SRE → Security/Compliance → Post-Release Loop)
- [x] Author 117 richly annotated nodes with fresher breakdowns, real artifacts (CLI/YAML/RFC/PR/SQL), mistakes, and upstream/downstream links
- [x] Author 148 typed directed edges including cross-phase feedback loops
- [x] Author 18 roles with seniority expectations, RACI matrix (14 × 8), 16-step A to Z feature walkthrough, and 45-term glossary
- [x] Build custom GPU-accelerated pan/zoom `GraphCanvas` with circles/boxes/pills/diamonds, animated Framer Motion flow dots, phase collapse, camera presets, and mini-map
- [x] Build Vercel Icon Rail + Command Tree `Sidebar` with Focus Mode card, Fresher Essentials filter, progress tracker, and High Contrast / Pure Monochrome toggle
- [x] Build `InspectorDrawer` slide-over with junior/senior breakdown, artifact copy button, handoff navigation, glossary pop-ins, and "Mark as Learned" persistence
- [x] Build native `<dialog>` `CommandPalette` (`Ctrl+K`) with fuzzy jump to nodes, roles, phases, glossary, and quick actions
- [x] Build `WalkthroughView`, `MatrixView`, `SimulatorView` (CI/CD + SEV-1 Incident), and `GlossaryDocsView`
- [x] Pass TypeScript check (`npx tsc --noEmit`) and production build (`npm run build`)

---

## v0.2.0 - Completed Expansion
- [x] Rebrand to **ShipTree** with original branching SVG logo (triangle mark removed)
- [x] Remove all em dashes and en dashes across the entire project (0 remaining)
- [x] Add **Phase 12: AI Coding Agents in Production** (9 nodes, 11 edges, RACI row, 4 glossary terms)
- [x] Add **Company Size Lens** (`Startup` / `Scale-up` / `Enterprise` badges `REQ` / `REC` / `OPT`)
- [x] Add **3 Tree Styles**: Horizontal Pipeline, Vertical Cascade, and Radial Mind Map
- [x] Add **PR Review Bug-Spotter Trainer** (5 planted bugs with explanations and fixes)
- [x] Add **CI/CD YAML Generator** (Vite, Next.js, Go, Python + 8 toggleable gates)
- [x] Add animated **Git Strategy Comparator** (`Trunk-Based`, `GitHub Flow`, `GitFlow`)
- [x] Add **Geist Light Theme** toggle (`T` shortcut) & semantic dual-theme tokens
- [x] Add **URL Deep-Linking** (`?node=&view=&size=&tree=&theme=&mode=`) + Share Link buttons
- [x] Upgrade Command Tree sidebar (filter pills, size lens, micro-bars, animated tree groups, theme switch)
- [x] Expand `agent/BRAINSTORM.md` with 12 fresh v0.3 to v1.0 concepts

---

## v0.3.0 - Completed Upgrade
- [x] Fix canvas drag inadvertently closing the open Inspector Drawer (`consumeDragMoved()` guard)
- [x] Upgrade **Radial Tree**: curved Core -> 12 Phase Hubs spokes, concentric dashed orbital guide rings, curved hub-to-node fan branches, outer orbital cross-phase arcs, interactive pulsing `ShipTree Core` button, and **FULL-mode animated flow pulses** working with zero selection
- [x] Upgrade **Radar Minimap**: real drag-to-scrub viewport box, node micro-dots, selected node ping ring, square radial orbital mode, and hide/show toggle
- [x] Add **1 Person to Tech Giant** (`EvolutionView`, 7 scaling stages from Solo Founder to 2,000+ AI-Native Giant) wired into IconRail, TopBar, Sidebar featured card, Command Palette, and `3` shortcut
- [x] Adapt **Walkthrough**, **Teams & RACI** (roles, RACI headers, career ladder), **Labs** (`CI/CD Runner`, `YAML Gen` presets, `Git Strategies` recommendations), and **Glossary** live to the active **Company Size Lens**
- [x] Polish **Sidebar** with featured Growth Journey card, inline phase expand/collapse buttons, and clean exposed grid layout
- [x] Confirm fonts are 100% locally bundled (`@fontsource/geist-sans` and `@fontsource/geist-mono`, zero CDN calls)
- [x] Add 8 fresh v0.4+ ideas to `agent/BRAINSTORM.md`

- [x] Add **`React.lazy` + `<Suspense>`** code splitting + `data-blueprint` manual chunking
- [x] Add **Vitest** graph integrity & hygiene suite (`tests/graph.integrity.test.ts`)
- [x] Add **Biome v2** config (`biome.json`) with clean `npm run lint` and `npm run format`
- [x] Add **Offline PWA** (`vite-plugin-pwa` + `public/icon.svg`)
- [x] Add **GitHub Actions CI** (`.github/workflows/ci.yml`) and `npm run ci` script

---

## v0.4.0 to v0.7.0 - Four-Phase Upgrade Complete
- [x] **Phase 1 (`v0.4.0`) Interactive Labs & Visualizers:** `HttpTraceLab`, `DbMigrationLab`, `GitCliLab`, `SloCalculatorLab`, `PostMortemLab`, `PipelineBuilderLab`, 4 branching SEV-1 scenarios (11 lab tabs total)
- [x] **Phase 2 (`v0.5.0`) Junior & Fresher Learning Superpowers:** 7 Role "Day in My Life" tracks, 40-question `QuizDeck`, blast-radius consequence badges, standup/interview confidence scripts, inline jargon popovers, 12-item First 90 Days roadmap, `Export Mastery .md`, personal notes & team tool override fields
- [x] **Phase 3 (`v0.6.0`) Canvas, Radial & Motion Upgrades:** Org Pyramid 4th layout, `Curve` / `90°` orthogonal edge routing, Dual-Axis Radial Sector Focus, Hop Distance (`1`/`2`/`All`), Click-to-Trace Packet Simulator (`Idea`/`PR Commit`/`SEV-1`), Auto-Play Cinematic A to Z Journey, Vim keyboard navigation (`J`/`K` nodes, `H`/`L` phases, `M` Core)
- [x] **Phase 4 (`v0.7.0`) Customization, Export & Scale:** Real company Case-Study Presets, Phase 08 infra latency/cost canvas chips & tooltips, Team Blueprint Pack Export/Import `.json`, A0 Poster SVG export, Multi-language / Simple English (`EN`/`Easy`/`HI`/`ES`/`JA`), Font Legibility Switcher (`geist`/`mono`/`readable`), viewport frustum culling virtualization

---

## Icebox / Future Ideas
- [?] Cloud-sync shared team blueprints (optional backend when users want multi-device sync)
- [?] Audio walkthrough narration paired with Cinematic Journey
- [?] Expand i18n glossary/node descriptions beyond UI chrome and phase headers
