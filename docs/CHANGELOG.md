# Master Changelog (`docs/CHANGELOG.md`)

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and Semantic Versioning.

## [1.0.1] - 2026-12-30

### Fixed (v1.0 Deep Bug Hunt & UI/UX Polish)
- Fixed canvas stacking order so column backdrops and pyramid tier bands sit on `z-0`, 2D `<canvas>` edges sit on `z-[1]`, and interactive headers/nodes sit on `z-[2]`
- Added cached SVG path sampling in `GraphEdgesCanvas` for directed arrowheads and exact flow pulse interpolation on all edge geometries; replaced hardcoded `#ef4444` with theme/mono-aware tokens
- Preserved `?embed=1` in `replaceState` URL sync and removed the 48px top gap on `InspectorDrawer` in embed mode
- Added `setCamera` to `usePanZoom` to sync culling/zoom when restoring cached cameras, cancelled wheel settle timer on `pointerdown`, and framed radial sector focus with top clearance
- Fixed failure HUD / packet HUD / legend overlaps, cleared `failureNodeId` when leaving graph view, and guarded spatial Arrow-Key navigation against modifiers/inputs
- Fixed `exportLineagePng` font readiness, Risk pill width measurement, and text truncation
- Interleaved `InterviewSimLab` candidates and disabled scoring with 0 picks; fixed `StackOnboardingPanel` timer cleanup, subpath links, and `aria-live`; polished `ArchDiffPanel` selects and same-preset message; memoized `StudyPathsPanel` `learnedSet`

## [1.0.0] - 2026-12-30

### Added (Final Speed Upgrades + 8 v1.0 Features)
- Replaced SVG edges with viewport-sized DPR-scaled 2D `<canvas>` (`GraphEdgesCanvas.tsx`) with cached `Path2D` + `rAF` flow pulses
- Replaced 4 static `Geist Sans` `.woff2` files with 1 `@fontsource-variable/geist` variable font
- Persisted camera state per layout across tab switches and adjusted radial `focusedSector` top padding
- Added Spatial Arrow-Key navigation, Quick-Chaos `Simulate Failure` downstream blast tracer, 1200x630 PNG lineage card export, and `?embed=1` chromeless embed mode
- Added `StackOnboardingPanel` (`ONBOARDING.md`), `ArchDiffPanel`, `InterviewSimLab` (12th lab tab), and `StudyPathsPanel` (4 goal-based tracks with ETAs)

## [0.7.1] - 2026-12-30

### Fixed (Deep Bug Hunt)
- Added `sanitizePrefs()` allowlist validation, `ErrorBoundary`, `vite:preloadError` reload, pre-paint theme script (no Light Mode FOUC), and safe `downloadBlob()`
- Rebuilt radial placement to eliminate all node overlaps (enforced by Vitest), fixed focused sector anchoring, guide rings, pyramid collapsed heights, edge routing kinks, and A0 SVG poster export
- Fixed Packet Trace zoom-hijack, cross-view camera focus queue, `ResizeObserver` culling, minimap clipping, TopBar responsiveness, `Escape` precedence, Vim shortcut guards, and Light Mode contrast tokens
- Fixed `DbMigrationLab` Postgres SQL, `YamlGeneratorLab` GHCR/needs/concurrency, `QuizDeck` unique shuffled options & retry queue, `PrTrainerLab` contrast & diff scroll, `PipelineBuilderLab` Firefox DnD & mono icons, `PostMortemLab` word-boundary checks, `HttpTraceLab` idempotent Kafka skip, `SloCalculatorLab` precision, `GitCliLab` dynamic SVG & base tracking, `SimulatorView` branching crisis text, `MatrixView` Startup RACI headers, and `RichText` multi-term alias popovers

## [0.7.0] - 2026-12-30

### Added (Phase 4: Customization, Export & Scale)
- **Case-Study Presets** (`Solo Indie SaaS`, `Early YC Team`, `High-Scale Payments`, `Hyper-Scale Cloud`)
- **Live Infra Cost & Latency Chips** surfaced on Phase 08 nodes & hover tooltips
- **Team Blueprint Pack** Export/Import `.json` bundling notes, custom tool overrides, progress, size lens, and case study
- **A0 Poster SVG Export** (`src/lib/exportPoster.ts`) for all 4 layouts
- **Multi-Language / Simplified English Toggle** (`EN`, `Easy`, `HI`, `ES`, `JA`)
- **Font Legibility Switcher** (`Geist`, `Mono`, `Readable`)
- **Canvas Virtualization** (viewport frustum culling with `340px` buffer)

## [0.6.0] - 2026-12-30

### Added (Phase 3: Canvas, Radial & Motion Upgrades)
- **Org Pyramid Topology** (`pyramid` 4th layout): 5 centered tiers widening from Executive Strategy to Delivery Engine
- **Orthogonal (90-degree) Edge Routing** (`Curve` / `90°` toggle) across all 4 layouts
- **Dual-Axis Radial Sector Focus**: expand any radial phase wedge outward via double-click or target button
- **Hop Distance Control** (`Hops: 1 | 2 | All`) wired into `traceLineage()`
- **Click-to-Trace Packet Simulator** (`Idea`, `PR Commit`, `SEV-1`) with glowing trail, camera auto-follow, and caption pill
- **Auto-Play Cinematic Journey** gliding across Phases `01` to `12` with reduced-motion guard
- **Vim-Style Keyboard Navigation**: `J`/`K` nodes, `H`/`L` phases, `M` Fresher Core toggle

## [0.5.0] - 2026-12-30

### Added (Phase 2: Junior & Fresher Learning Superpowers)
- `src/data/roleTracks.ts`: 7 role-focused "Day in My Life" tracks (`All`, `Jr FE`, `Jr BE`, `SRE`, `QA`, `Design`, `AI Eng`) wired into `Sidebar.tsx` and dimming unrelated canvas nodes and edges
- `src/data/enrichment.ts`: failure-mode blast-radius classification (`Outage`, `Data Breach`, `Double Charge`, `Cloud Waste`, `Bad UX`, `Burnout`, `Slow Shipping`), standup and interview confidence scripts, and Phase 08 `p99` latency + cost-trap hints
- `GraphNode.tsx` + `Sidebar.tsx`: optional Blast-Radius badge toggle rendering consequence pills across all 4 node shapes
- `QuizDeck.tsx`: 40-question multiple-choice flashcard deck with hints, retry queue, streak tracking, and persisted stats inside `GlossaryDocsView.tsx`
- `RichText.tsx`: inline hover/click jargon analogy popovers without `dangerouslySetInnerHTML`
- `GlossaryDocsView.tsx`: expanded 12-item First 90 Days onboarding roadmap (`Day 1` to `Month 3`) and `Export Mastery .md` download button
- `InspectorDrawer.tsx`: blast-radius pill, Phase 08 infra latency/cost box, standup/interview scripts, and local-saved personal notes + team tool override fields

## [0.4.0] - 2026-12-30

### Added (Phase 1: Interactive Labs & Visualizers)
- `HttpTraceLab.tsx`: 12-hop animated request latency waterfall (`Cache HIT` vs `Cache MISS`)
- `DbMigrationLab.tsx`: 5-step Expand-Contract visualizer + Naive 1-Step rename crash simulator
- `GitCliLab.tsx`: safe interactive Git terminal with live commit graph updates
- `SloCalculatorLab.tsx`: error budget, failed requests, 14.4x burn-rate alert, and infra cost calculator
- `PostMortemLab.tsx`: blameless incident report builder with blame-language guardrail & Markdown export
- `PipelineBuilderLab.tsx`: 10-stage drag-and-drop + accessible arrow ordering quiz
- Expanded `SimulatorView.tsx` to 11 hands-on tabs and 4 branching SEV-1 outage scenarios

## [0.3.0] - 2026-12-30

### Added
- **1 Person to Tech Giant** view (`EvolutionView.tsx` + `src/data/evolution.ts`): 7 step-by-step scaling stages from Solo Founder to 2,000+ AI-Native Tech Giant with clickable added nodes, skipped overkill items, stack snapshots, breaking points, and one-click size-lens application
- **Company Size Lens Propagation**: Walkthrough, 18 Roles (`Active` / `Shared Hat` / `Dedicated`), RACI headers, Career Ladder rungs, CI/CD Runner (`REQ`/`OPT`), YAML Generator size presets, Git Strategy recommendations, and Glossary relevance tags all adapt live
- **Interactive Radar Minimap**: real pointer drag scrubbing, real node micro-dots, selected node beacon, radial guide rings, square radial shape, and collapse toggle
- **Sidebar Upgrades**: featured `1 Person to Tech Giant` card and inline Expand/Collapse All controls

### Stack & Engineering Upgrades
- Added **`React.lazy` + `<Suspense>`** route-level code splitting for `WalkthroughView`, `EvolutionView`, `MatrixView`, `SimulatorView`, and `GlossaryDocsView`, plus `data-blueprint` manual chunking
- Added **Vitest** (`vitest.config.ts` + `tests/graph.integrity.test.ts`): 8 automated tests verifying graph integrity, fresher completeness, layout NaN safety, Size Lens rules, and zero em/en dashes
- Added **Biome v2** (`biome.json`) linting and formatting (`npm run lint`, `npm run format`) and resolved all lint/a11y/hook-dependency warnings
- Added **Offline PWA** (`vite-plugin-pwa` + `public/icon.svg` manifest & Workbox asset precaching)
- Added real **GitHub Actions CI workflow** (`.github/workflows/ci.yml`) running `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`

### Fixed & Improved
- Fixed pan/drag gestures closing the open Inspector Drawer by adding `consumeDragMoved()` inside `usePanZoom.ts`
- Rebuilt **Radial Tree** geometry and animations: curved spokes from `ShipTree Core` to 12 Phase Hubs, concentric guide rings with gentle orbital dash motion, curved hub-to-node fan branches, outer orbital cross-phase arcs, interactive pulsing core button, and full-mode animated flow pulses (previously suppressed when unselected)
- Confirmed zero big hyphens (em or en dashes) remain across all v0.3 files

## [0.2.0] - 2026-12-30

### Added
- Original `ShipTreeLogo` geometric branch emblem replacing the triangle mark
- **Phase 12: AI Coding Agents in Production** (`src/data/nodesAiAgents.ts`): 9 nodes covering Spec Pack, Guardrails, Coding Agent, Sandbox Branch, Eval Harness, Security & Slopsquatting Gate, Diff Scope Check, Human Engineer Review, and AI Telemetry Loop
- **Company Size Lens** (`src/data/sizeLens.ts`): Startup (3 to 15 devs), Scale-up (20 to 200 devs), Enterprise (500+ devs) badging every node as `REQ`, `REC`, or `OPT`
- **3 Animated Tree Styles**: Horizontal Pipeline, Vertical Cascade, and Radial Mind Map (`ShipTree Core` orbital constellation)
- **PR Bug-Spotter Trainer** (`PrTrainerLab.tsx`): realistic diff with 5 planted production bugs (leaked secret, missing AuthZ/IDOR, N+1 SQL, unhandled promise, XSS)
- **CI/CD YAML Generator** (`YamlGeneratorLab.tsx`): stack presets (Vite, Next.js, Go, Python) + 8 toggleable gates with Copy and Download
- **Git Strategy Comparator** (`GitStrategyLab.tsx`): animated Framer Motion SVG diagrams for Trunk-Based Dev, GitHub Flow, and GitFlow
- **Geist Light Theme** CSS token palette paired with pitch Dark mode (`T` shortcut)
- **URL Deep-Linking**: syncs `view`, `node`, `mode`, `size`, `tree`, and `theme` cleanly via `history.replaceState` plus Copy Share Link buttons
- Upgraded **Command Tree Sidebar**: `All` / `Core` / `Saved` / `Todo` filters, Company Size Lens selector, per-phase progress micro-bars, animated accordion expansion, Light/Dark segmented switch, and keyboard shortcut legend
- 4 new glossary terms (`AI Spec Pack`, `Agent Sandbox`, `Eval Harness`, `Slopsquatting`), bringing total to 49 terms, plus Phase 12 RACI activity row

### Changed
- Rebranded app and documentation from `How Production` to **ShipTree**
- Swept and replaced all 308 em dashes and en dashes across code and markdown with clean ASCII punctuation
- Expanded Framer Motion spring transitions across layout switches, filter pills, sidebar accordions, role cards, and lab diagrams

## [0.1.0] - 2026-12-30

### Added
- **Project Foundation & Docs Suite**
  - Root `README.md` and `CHANGELOG.md`
  - `/agent` workspace: `README.md`, `CONTEXT.md`, `TASKS.md`, `BRAINSTORM.md`, `AGENTS_MAP.md`
  - `/docs` hub: `README.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `SCHEMA_GUIDE.md`, `JUNIOR_GUIDE.md`, `ROADMAP.md`, `GLOSSARY.md`, `CONTRIBUTION_GUIDE.md`, `CHANGELOG.md`
- **Core App Scaffold**
  - Vite 6 + React 19 + TypeScript 5 + Tailwind CSS v4 + Framer Motion 12 + Lucide React + bundled Geist Sans & Geist Mono fonts
  - Vercel Geist monochrome theme tokens (`#000000` canvas, `#0a0a0a`/`#111111` surfaces, `1px #333333` exposed grids, `#FFFFFF` inverted CTA pills)
  - Pure Monochrome / High Contrast toggle and Focus Mode card
- **Complete A to Z Production Knowledge Graph**
  - 11 production phases (`01 Strategy & Product` through `11 Post-Release & Feedback Loop`)
  - 117 nodes spanning circles (roles/actors), sharp boxes (systems/pipelines/artifacts), pills (environments/rituals/flags), and diamonds (quality/security/rollback gates)
  - 148 directed edges with upstream/downstream lineage spotlighting and feedback loops
  - 18 engineering/product/ops roles, 14×8 RACI matrix, 16-step A to Z walkthrough, and 45 plain-English glossary terms
- **Interactive Views & Features**
  - `GraphCanvas`: GPU-accelerated pan/zoom, collapsible phases, camera presets, animated Framer Motion flow pulses, mini-map, legend, Fresher Essentials filter
  - `InspectorDrawer`: plain-English explanation, junior vs senior breakdown, real CLI/YAML/SQL/PR artifact with copy button, common fresher mistakes, connected handoffs, glossary chips, and "Mark as Learned" persistence (`localStorage`)
  - `WalkthroughView`: interactive step-by-step A to Z feature story (*"One-Click Dark Mode Checkout"*)
  - `MatrixView`: Org Structure hierarchy, Career Ladder (`Intern → Principal / EM`), and RACI Collaboration Matrix
  - `SimulatorView`: Interactive **CI/CD Pipeline Runner** (with optional failure & review-change injection) + **SEV-1 Incident War Room & Auto-Rollback** simulation
  - `GlossaryDocsView`: Searchable 45-term fresher glossary, interactive Week-1/Month-1 Junior Checklist, and docs quick index
  - `CommandPalette`: Native `<dialog>` (`showModal()`, `closedby="any"` + fallback) Dev Palette (`Ctrl+K`) with keyboard navigation and quick actions

### Polish & QA Fixes
- Added safe zero-dependency `RichText` formatter rendering `**bold**`, `*italic*`, and inline `` `code` `` cleanly inside drawers, roles, walkthrough, and glossary
- Anchored `InspectorDrawer` cleanly beneath the `48px` `TopBar` (`top-12`) so tabs and `Ctrl+K` stay reachable while inspecting
- Prevented `TopBar` crowding/wrapping on `1440px` viewports and improved sidebar shape legend spacing, artifact wrapping, and RACI `I` badge contrast
- Added `prefers-reduced-motion` guard for SVG `<animateMotion>` flow pulse dots

### Accessibility & Web Standards
- Native `<dialog>` modal semantics with `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`
- `<MotionConfig reducedMotion="user">` honoring OS reduced-motion preferences
- Semantic landmarks, skip-to-content link, `:focus-visible` outlines, custom dark scrollbars with WebKit fallback
