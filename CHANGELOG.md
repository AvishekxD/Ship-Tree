# Changelog

All notable changes to **ShipTree** are documented in full inside [docs/CHANGELOG.md](docs/CHANGELOG.md).

## [1.0.1] - 2026-12-30

### Fixed (v1.0 Deep Bug Hunt & UI/UX Polish)
- **Canvas Layering & Edges (`GraphCanvas`, `GraphEdgesCanvas`):** Moved column backdrops and pyramid tier bands into a separate `z-0` layer strictly below the `z-[1]` 2D `<canvas>` edges, with interactive headers and nodes on `z-[2]` (`pointer-events-auto`); added cached SVG path sampling (`M/L/Q/C`) for directed arrowheads and exact flow pulse tracking along Bezier, curved, and 90-degree orthogonal paths; respected `monoMode` and `--status-err-text` for escalation/failure edges; fixed redundant radial fan cache check
- **Embed Mode & Drawer (`App`, `InspectorDrawer`):** Preserved `?embed=1` in `replaceState` URL sync; eliminated the dead 48px gap above `InspectorDrawer` in embed mode; wrapped `exportLineagePng` calls with error handling
- **Camera, HUD & Keyboard (`usePanZoom`, `GraphCanvas`):** Exposed `setCamera` so switching back to a cached `treeStyle` syncs culling and zoom label; cancelled `wheelSettleRef` on `pointerdown`; framed focused radial sectors with `fitBox` and extra top clearance; stacked the failure blast banner above packet/journey HUDs and hid the shape legend during active failure simulation; cleared `failureNodeId` when switching views; guarded spatial Arrow-Key navigation against modifiers and editable inputs and panned to the selected node
- **PNG Export & v1.0 Panels (`exportLineagePng`, `InterviewSimLab`, `StackOnboardingPanel`, `ArchDiffPanel`, `StudyPathsPanel`):** Awaited `document.fonts.ready`, measured Risk pill width after setting font, truncated long titles/taglines/handoffs; interleaved `InterviewSimLab` answer candidates and disabled scoring with 0 picks; cleaned up copy timer, preserved pathname in generated `ONBOARDING.md` links, and added `aria-live` copy announcement; padded `ArchDiffPanel` selects and added same-preset hint; memoized `learnedSet` in `StudyPathsPanel`

## [1.0.0] - 2026-12-30

### Added (Final Speed Upgrades + 8 v1.0 Features)
- **Viewport-Sized 2D `<canvas>` Edge & Pulse Renderer** (`GraphEdgesCanvas.tsx`): replaces the 5200x5200 SVG edge layer with a DPR-scaled viewport `<canvas>` using cached `Path2D` objects and lightweight `rAF` flow pulses (zero SMIL overhead)
- **Geist Sans Variable Font** (`@fontsource-variable/geist`): replaced 4 static `.woff2` weights with 1 variable `.woff2` covering weights 100 to 900
- **Camera Persistence & Radial Focus Padding**: remembers pan/zoom per layout across tab switches and offsets focused radial sectors so top cards clear the focus chip cleanly
- **Spatial Arrow-Key Navigation**: `ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight` jumps to the visually nearest node on the canvas
- **Quick-Chaos `Simulate Failure` Mode** (`traceFailureBlast`): red downstream blast simulation button inside `InspectorDrawer` with live impact count banner
- **PNG Social / README Card Export** (`src/lib/exportLineagePng.ts`): exports a crisp 1200x630 PNG lineage card for any node
- **Embeddable Read-Only Mode (`?embed=1`)**: chromeless canvas view for docs, Notion, and college CS embeds
- **My Team's Stack Onboarding Generator** (`StackOnboardingPanel.tsx`): check off real tools to export a tailored `ONBOARDING.md` with clickable ShipTree links
- **Side-by-Side Architecture Diff** (`ArchDiffPanel.tsx`): compare any 2 company size or case-study presets side by side
- **System Design Interview Simulator** (`InterviewSimLab.tsx`): 12th lab tab scoring architecture picks against senior rubrics across 4 real prompts
- **Prerequisite & Study Path Engine** (`StudyPathsPanel.tsx`): 4 goal-oriented reading queues with progress, estimated minutes, and completion ETA

## [0.7.1] - 2026-12-30

### Fixed (Deep Bug Hunt)
- **Security & Crash Prevention:** Added shared `sanitizePrefs()` allowlist validator for `loadPrefs()` and JSON pack import (blocks invalid enums like `"constructor"`, arrays, `NaN`, unknown IDs, and `__proto__` keys); added `ErrorBoundary` and `vite:preloadError` reload recovery for mid-session PWA deployments
- **Radial & Pyramid Layout:** Replaced fixed radial spacing with collision-free outward packing (**0 overlapping pairs** across unfocused and focused modes, anchored at top arc, dynamic guide rings); fixed pyramid collapsed card heights, vertical/pyramid feedback routing through outer rails, and horizontal long-feedback direction kinks; fixed A0 SVG poster export (tier bands, diamonds, arrowheads, labels, clip paths, branch z-order)
- **Canvas Controls & Shortcuts:** Removed `camera.scale` hijack from Packet Trace effect, auto-expanded collapsed phases on packet/journey/deep-link navigation, added pending camera action queue across `AnimatePresence`, `ResizeObserver` viewport culling + clipped minimap rect, centralized `Escape` precedence, guarded `J/K/H/L/E/C/R` shortcuts to Graph view & outside open modals, filtered Vim `J/K` by `roleTrack` & `caseStudy`, fixed TopBar responsive overflow, added mobile backdrop scrim & `Scale` tab, and deferred `URL.revokeObjectURL` via `downloadBlob()`
- **Labs, Quiz & Accessibility:** Fixed PostgreSQL `UPDATE ... LIMIT` syntax + `INSERT` + safe `NOT NULL` in `DbMigrationLab`, valid GHCR push + `deploy_canary.needs` + safe concurrency in `YamlGeneratorLab`, `QuizDeck` 4-option uniqueness + seeded shuffle + non-trapping retry deck, `PrTrainerLab` Light Mode `SUSPECT` contrast + horizontal scroll layout, Firefox drag-and-drop & mono-safe icons in `PipelineBuilderLab`, word-boundary blame detection across `title` in `PostMortemLab`, idempotent Kafka `SKIP` in `HttpTraceLab`, exact `step={0.001}` & burn-rate precision in `SloCalculatorLab`, dynamic SVG & branch base tracking in `GitCliLab`, real branching crisis copy & size-derived badges in `SimulatorView`, unique Startup RACI headers + sticky column + accessible cells in `MatrixView`, full alias/multi-term linking in `RichText`, Light Mode theme-color pre-paint script in `index.html`, and WCAG AA contrast tokens in `index.css`

## [0.7.0] - 2026-12-30

### Added (Phase 4: Customization, Export & Scale)
- **Real Company Case-Study Presets** (`src/data/caseStudies.ts`): highlight exact nodes for `Solo Indie SaaS`, `Early YC Team`, `High-Scale Payments`, and `Hyper-Scale Cloud`
- **Live Infra Cost & Latency Chips** (`GraphNode.tsx`): Phase 08 nodes now display `p99` latency chips and hover cost-trap tooltips directly on the canvas (in addition to `InspectorDrawer`)
- **Team Blueprint Pack Export / Import JSON** (`Sidebar.tsx` + `App.tsx`): export and share `nodeNotes`, `teamToolOverrides`, `learnedIds`, `bookmarkedIds`, `checklistIds`, `companySize`, and `caseStudy`
- **Print-Ready A0 Vector Poster SVG Export** (`src/lib/exportPoster.ts`): exports any active layout (`horizontal`, `vertical`, `radial`, `pyramid`) matching Dark or Light theme
- **Multi-Language / Simplified English Mode** (`src/data/i18n.ts`): `EN`, `Simple English`, `Hindi`, `Espanol`, and `Japanese` UI labels and phase names
- **Font Legibility Switcher** (`geist`, `mono`, `readable`) applied via `html[data-font]` CSS rules
- **Canvas Virtualization** (`GraphCanvas.tsx`): viewport frustum culling with `340px` buffer keeping off-screen node DOM unmounted while zooming/panning

## [0.6.0] - 2026-12-30

### Added (Phase 3: Canvas, Radial & Motion Upgrades)
- **Org Pyramid Topology** (`pyramid` 4th layout in `src/lib/layout.ts`): 5 centered tiers from Leadership & Product Vision down to Delivery Engine & Live Systems
- **Orthogonal (90-degree) Edge Routing** (`Curve` / `90°` toggle): rounded Manhattan polylines in horizontal/vertical/pyramid and concentric elbow arcs in radial
- **Dual-Axis Radial Sector Focus**: expand any phase wedge outward into a magnified arc via double-click or the target icon on radial phase hubs
- **Hop Distance Selector** (`Hops: 1 | 2 | All`): adjusts `traceLineage(nodeId, hopDistance)` depth inside Focus / selected mode
- **Click-to-Trace Packet Simulator** (`src/data/packetTraces.ts`): animate `Idea`, `PR Commit`, and `SEV-1` paths hop-by-hop with camera auto-follow, pause/step controls, and glowing trails
- **Auto-Play Cinematic Journey**: glides camera sequentially across Phases `01` to `12` with fresher tips and reduced-motion safety
- **Vim-Style Keyboard Navigation**: `J`/`K` step through nodes, `H`/`L` jump across phases, `M` toggles Fresher Essentials core mode

## [0.5.0] - 2026-12-30

### Added (Phase 2: Junior & Fresher Learning Superpowers)
- **Role "Day in My Life" Tracks** (`roleTracks.ts`): `Jr FE`, `Jr BE`, `SRE`, `QA`, `Design`, and `AI Eng` curated weekly node paths.
- **Spaced-Repetition Flashcard Quiz** (`QuizDeck.tsx`): 40 multiple-choice cards with retry queue, hints, and persisted best streak.
- **Failure-Mode Blast-Radius Badges**, **Standup / Interview Scripts**, and **Phase 08 p99 Latency & Cost Trap Hints** (`enrichment.ts`).
- **Inline Jargon Popovers** inside `RichText` showing instant 1-sentence analogies on hover/click.
- **First 90 Days Onboarding Roadmap** (Day 1 through Month 3) and **Export Mastery `.md`** checklist download.
- **Per-Node Team Notes & Custom Tooling** persisted locally inside the Inspector Drawer.

## [0.4.0] - 2026-12-30

### Added (Phase 1: Interactive Labs & Visualizers)
- **HTTP Request Trace Explorer** (`HttpTraceLab.tsx`): 12-hop animated `POST /checkout` waterfall with cache HIT/MISS latency comparison.
- **Zero-Downtime DB Migration Visualizer** (`DbMigrationLab.tsx`): `Expand -> Dual-Write -> Backfill -> Switch Reads -> Contract` plus Naive 1-Step Crash comparison.
- **Git CLI Cheat Sheet Lab** (`GitCliLab.tsx`): interactive sandbox terminal + live SVG commit graph for `rebase`, `--force-with-lease`, `revert`, `cherry-pick`, and `reflog`.
- **SLO & Error Budget Calculator** (`SloCalculatorLab.tsx`): `99.0%` to `99.999%` availability slider, monthly downtime, failed request budget, burn-rate page alerts, and infra cost tier.
- **Blameless Post-Mortem Writer** (`PostMortemLab.tsx`): structured markdown generator with real-time blame-phrase detection.
- **Pipeline Drag-and-Drop Builder Quiz** (`PipelineBuilderLab.tsx`): 10-stage ordering game with drag-and-drop and keyboard arrows.
- **Expanded SEV-1 Outage Drills**: added `DB Pool Exhausted`, `Redis Evicted Locks`, and `Bad DNS TTL Cutover` scenarios.

## [0.3.0] - 2026-12-30

### Added & Fixed
- Fixed canvas panning/dragging inadvertently closing the open Inspector Drawer.
- Upgraded **Radial Tree** with curved Core-to-Phase spokes, concentric dashed orbital guide rings, curved hub-to-node fan branches, outer orbital arcs, pulsing interactive `ShipTree Core`, and full-mode animated flow pulses working even when nothing is selected.
- Upgraded **Radar Minimap** with real drag-to-scrub viewport panning, node micro-dots, selected node ping, square radial mode, and hide/show toggle.
- Added **1 Person to Tech Giant** (`EvolutionView`, 7 scaling stages) in the Sidebar, Icon Rail, TopBar, and Command Palette (`3` shortcut).
- Made **Walkthrough**, **Teams & RACI**, **Career Ladder**, **CI/CD Runner**, **YAML Generator**, **Git Strategies**, and **Glossary** adapt dynamically to the active **Company Size Lens**.
- Polished **Sidebar** with featured Growth Journey card and inline phase expand/collapse buttons.

## [0.2.0] - 2026-12-30

### Added & Changed
- Rebranded to **ShipTree** with an original branching-node SVG logo mark (removed triangle mark).
- Removed every em dash and en dash across the entire codebase and docs (308 replacements).
- Added **Phase 12: AI Coding Agents in Production** (9 nodes, 11 edges, 4 new glossary terms, RACI row). Total: 12 phases, 126 nodes, 159 edges, 49 glossary terms.
- Added **3 Tree Styles**: Horizontal Pipeline, Vertical Cascade, and Radial Mind Map with animated node morph transitions.
- Added **Company Size Lens** (`Startup` / `Scale-up` / `Enterprise`) badging nodes as `REQ`, `REC`, or `OPT`.
- Added **5-Lab Studio**: CI/CD Runner, SEV-1 Drill, **PR Bug-Spotter Trainer**, **CI/CD YAML Generator**, and animated **Git Strategy Comparator**.
- Added **Geist Light Theme** toggle, **URL Deep-Linking** (`?node=&view=&size=&tree=&theme=&mode=`), and upgraded **Command Tree Sidebar** with filter pills (`All`, `Core`, `Saved`, `Todo`), per-phase progress micro-bars, Share Link button, Light/Dark segmented switch, and keyboard legend.

## [0.1.0] - 2026-12-30

### Added
- Complete v0.1.0 A to Z Tech Production Company interactive web application built with Vite, React 19, TypeScript, Tailwind CSS v4, Framer Motion, and Lucide React.
- Vercel Geist monochrome theme with 1px `#333333` exposed grids, icon rail, Command Tree sidebar, inverted Focus Mode card, and Pure Monochrome / High Contrast toggle.
- 11 production phases, 117 richly annotated nodes with fresher breakdowns, 148 directed edges, 18 roles, 45 glossary terms, 16-step walkthrough, RACI matrix, and interactive CI/CD + SEV-1 Incident simulators.
- Full `docs/` and `agent/` multi-README documentation suite.

See [docs/CHANGELOG.md](docs/CHANGELOG.md) for the itemized log.
