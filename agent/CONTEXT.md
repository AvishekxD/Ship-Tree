# Agent Context Brief (`agent/CONTEXT.md`)

Fast 30-second orientation for any agent joining this repository.

## Mission
Build the most thorough, junior-friendly, ultra-fast interactive visual map of how real tech production companies work from **A to Z**: people, teams, rituals, Git, PR review, full CI/CD, cloud/infra, observability/incidents, security/compliance, and post-release feedback loops: styled with the **Vercel Geist** monochrome design system.

## Architecture Snapshot
- **Frontend-only static SPA** (Vite 6 + React 19 + TypeScript 5 + Tailwind CSS v4 + Framer Motion 12 + Lucide React).
- **Single Source of Truth:** Typed data modules under `src/data/`:
  - `phases.ts` (11 ordered phases, `01` through `11`)
  - `roles.ts` (18 production roles with seniority tasks & icons)
  - `nodes*.ts` (117 nodes split across 6 balanced data files so edits stay small)
  - `edges.ts` (148 directed edges including cross-phase feedback loops)
  - `walkthrough.ts` (16-step A to Z feature story)
  - `raci.ts` (14 production activities × 8 core teams)
  - `glossary.ts` (45 plain-English terms)
  - `index.ts` (maps, lookup helpers, `validateGraphData()`)
- **Custom Layered Graph Engine (`src/lib/layout.ts`):**
  - Renders 11 horizontal phase columns left-to-right; collapsible columns shrink to a slim vertical rail (`84px`).
  - Dense phases (like Phase 07 CI/CD) automatically split into 2 clean vertical sub-tracks so connector curves remain legible.
  - Pure SVG cubic Bezier & orthogonal-stepped connectors with optional Framer Motion animated pulse dots on active/selected lineage paths.
  - Uses CSS `transform: translate3d(x, y, 0) scale(z)` for 60fps panning/zooming with zero layout thrash.
- **State Management:** Lightweight React state + `useMemo` indexes inside `src/App.tsx`, persisted to `localStorage` via `src/lib/storage.ts` (`learnedIds`, `bookmarkedIds`, `monoMode`, `focusMode`, `fresherOnly`, `showFlowDots`).

## Key UI Components
| Component | Responsibility |
| --- | --- |
| `IconRail.tsx` | Slim left vertical rail (matching Vercel Command Tree screenshot) switching views + quick toggles |
| `Sidebar.tsx` | Collapsible Command Tree sidebar: live filter, quick actions, Focus Mode inverted card, phase/node outline, learning progress bar, footer toggles |
| `TopBar.tsx` | Exposed 1px header with breadcrumb, active view switcher (`layoutId` white pill), live node count, `Ctrl+K` trigger |
| `GraphCanvas.tsx` | Pan/zoom viewport, column grid headers, camera presets, SVG edges, `GraphNode` items, legend, mini-map, zoom HUD |
| `GraphNode.tsx` | Semantic shape renderer (`circle`, `box`, `pill`, `diamond`) with icons, status dots, badges, hover/spotlight states |
| `InspectorDrawer.tsx` | Slide-over deep-dive card for freshers: plain-English summary, junior vs senior breakdown, real CLI/YAML artifact, mistakes, handoffs, glossary chips, "Mark as Learned" |
| `CommandPalette.tsx` | Native `<dialog>` (`showModal()`, `closedby="any"` + fallback) Dev Palette for instant jump & actions |
| `WalkthroughView.tsx` | Step-by-step A to Z interactive story timeline |
| `MatrixView.tsx` | Engineering Org Hierarchy + Career Ladder + RACI Matrix |
| `SimulatorView.tsx` | Live CI/CD Pipeline Runner + SEV-1 Incident War Room simulator |
| `GlossaryDocsView.tsx` | Searchable Glossary + Junior Week-1 Checklist + Repo Docs index |

## Design Tokens (Quick Reference)
Defined in `src/index.css`:
- `--bg-void: #000000`
- `--bg-panel: #0a0a0a`
- `--bg-surface: #111111`
- `--bg-elevated: #171717`
- `--border-subtle: #222222`
- `--border-grid: #333333`
- `--text-primary: #ffffff`
- `--text-secondary: #a1a1aa`
- `--text-muted: #71717a`
- Pure Monochrome override: `[data-mono="true"]` desaturates all tiny semantic dots to crisp silver/white.

## Current Baseline
- Version: `0.7.0`
- Brand: `ShipTree`
- Node count: `126`
- Phases: `12` (includes Phase 12: AI Coding Agents in Production)
- Edges: `159`
- Roles: `18`
- Glossary terms: `49`
- Walkthrough steps: `16`
- Evolution stages: `7` (1 person Solo Founder to 2,000+ AI-Native Giant)
- Views: `6` (`graph`, `walkthrough`, `evolution`, `matrix`, `simulator`, `glossary`)
- Tree styles: `horizontal` (Pipeline), `vertical` (Cascade), `radial` (Mind Map with sector focus), `pyramid` (5-tier Org Pyramid)
- Edge routing: `bezier` curves or `orthogonal` 90-degree schematic routing
- Themes: `dark` and `light` (+ Pure Monochrome, High Contrast, Font presets `geist`/`mono`/`readable`)
- Languages: `en`, `simple`, `hi`, `es`, `ja`
- Labs: 11 tabs (CI/CD Runner, 4 branching SEV-1 Drills, PR Bug-Spotter, YAML Gen, Git Strategies, HTTP Trace, DB Migration, Git CLI, SLO Calc, Post-Mortem Writer, Pipeline Quiz)
- Learning superpowers: 7 Role Tracks, 40-question `QuizDeck`, Blast-Radius pills, Standup/Interview scripts, inline jargon popovers, 90-day roadmap, `.md` mastery export, local notes & tool overrides
- Global Lenses: `companySize` (`all`/`startup`/`scaleup`/`enterprise`), `roleTrack`, `caseStudy` (`indie`/`yc`/`payments`/`hyperscale`)
- Exports: A0 Vector SVG poster (`src/lib/exportPoster.ts`), `.md` mastery summary, `.json` Team Blueprint Pack export/import
