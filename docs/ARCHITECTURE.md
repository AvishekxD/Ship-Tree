# Architecture (`docs/ARCHITECTURE.md`)

## High-Level System Overview

**ShipTree** is a zero-backend, static, client-rendered Single Page Application (SPA) optimized for instant load times, 60fps pan/zoom graph rendering, and effortless content extensibility.

```text
src/
├── data/                # Typed static knowledge graph (phases, roles, nodes, edges, walkthrough, raci, glossary)
├── types/               # Strict TypeScript schema contracts
├── lib/
│   ├── layout.ts        # Deterministic layered A to Z DAG layout + Bezier edge routing
│   └── storage.ts       # Safe localStorage adapter for progress & preferences
├── hooks/
│   ├── usePanZoom.ts    # GPU-accelerated pan/zoom + camera fly-to presets
│   └── useKeyboardShortcuts.ts
└── components/          # Modular Vercel Geist UI shell + 5 views + native <dialog> Command Palette
```

## Why a Custom Layered Canvas (Instead of Heavy Graph Libraries)?

1. **Speed & Bundle Size:** Zero heavy simulation engine (no force-directed tick loop burning CPU on idle). Every node position is computed deterministically in `< 2ms` inside a pure memoized function (`computeGraphLayout`).
2. **True Semantic Shapes:** Nodes render crisply as **circles** (People/Roles), **sharp 1px grid boxes** (Systems/Pipelines/Artifacts), **pills** (Environments/Rituals/Feature Flags), and **rotated/clipped diamonds** (Quality/Security/Approval Gates) with full Tailwind + Lucide + Framer Motion control.
3. **60fps GPU Transforms:** Panning and zooming apply a single `transform: translate3d(x, y, 0) scale(z)` wrapper on the world layer. Individual nodes do not reflow during camera drags.
4. **Native Accessibility:** Nodes are real semantic `<button>` elements inside structured phase sections: keyboard tabbable, screen-reader friendly, and paired with the `Matrix` and `Walkthrough` outline views.

## Layout Math (`src/lib/layout.ts`)

- **Columns (Phases 01 to 11):** Laid out left-to-right starting at `x = 48`.
  - Standard expanded phase column: `312px` wide (single vertical stack of cards/circles/diamonds).
  - Wide multi-track phase (Phase 07 CI/CD, 18 nodes): `640px` wide (2 balanced sub-columns with a `40px` internal gutter so gates and environments breathe).
  - Collapsed phase column: `80px` slim vertical rail showing phase index, color dot, rotated title, and node count.
  - Inter-phase horizontal gutter: `76px` for clean cross-phase Bezier connector routing.
- **Lineage Spotlight:** Selecting a node runs a lightweight BFS over incoming (`upstream`) and outgoing (`downstream`) adjacency maps to highlight the full active path and gently dim unrelated nodes.
- **Edge Types:**
  - `flow`: primary left-to-right progression (solid crisp line, optional animated pulse dot)
  - `gate`: approval / automated check checkpoint (sharp dashed or accent stroke)
  - `review`: peer/senior review iteration loop (subtle curved arc)
  - `feedback`: post-release or post-mortem loop back to earlier phases (subtle sweeping arc along the bottom track!)
  - `escalation`: incident/support escalation path (dashed high-signal edge)
  - `data`: runtime traffic / telemetry / storage dependency

## Accessibility & Modern Web Platform Choices
- **Command Palette (`Ctrl+K`):** Uses native `<dialog>` opened with `showModal()`, `closedby="any"` light dismiss + bounds-check pointer fallback, and `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop` (no `overflow: hidden` mutation on `html`/`body`).
- **Motion Respect:** Entire app wrapped in `<MotionConfig reducedMotion="user">`; SVG animated pulse dots disable when reduced motion is preferred.
- **Scrollbars:** Standard `scrollbar-color` + `scrollbar-width: thin` with `@supports not (scrollbar-color: auto)` WebKit fallback and ≥ 3:1 thumb contrast.
- **Focus & Landmarks:** Single `<h1>`, skip-to-content link, `<header>`, `<nav aria-label="...">`, `<main>`, `<aside>`, `:focus-visible` crisp high-contrast outlines, polite `aria-live` region for simulator & filter updates.

## Performance Budgets
- Initial JS bundle (gzipped): target `< 160 kB`
- Layout computation (`117 nodes`, `148 edges`): `< 3 ms`
- Frame time during pan/zoom drag: `≤ 16.6 ms` (60fps)
- Runtime network dependencies: `0` (fonts bundled via `@fontsource` or system fallback)
