# Design System: Vercel Geist Monochrome (`docs/DESIGN_SYSTEM.md`)

Inspired directly by the **Vercel Geist** visual philosophy: extreme restraint, exposed `1px` structural grids, zero decorative bloat, and surgical `Geist Mono` tabular metrics.

## Color Tokens: 60 / 30 / 10 Rule

| Proportion | Token | Hex | Usage |
| --- | --- | --- | --- |
| **60% Void** | `--bg-void` | `#000000` | Main canvas background, deep shell frame |
| Surface | `--bg-panel` | `#0a0a0a` | Sidebar, top bar, rail, drawer backdrop surface |
| Surface | `--bg-surface` | `#111111` | Node boxes, cards, inputs, panels |
| Surface | `--bg-elevated` | `#171717` | Hover states, active row highlights, terminal panes |
| **30% Grid** | `--border-subtle` | `#222222` | Inner hairlines, subtle list dividers |
| **30% Grid** | `--border-grid` | `#333333` | Exposed 1px structural borders replacing card shadows |
| **10% CTA** | `--cta-bg` / `--cta-text` | `#FFFFFF` / `#000000` | Active nav pills, primary CTA buttons, inverted Focus Mode card |
| Text | `--text-primary` | `#FFFFFF` | Headings, active titles |
| Text | `--text-secondary` | `#A1A1AA` | Descriptions, secondary metadata (contrast > 7:1 on `#000`) |
| Text | `--text-muted` | `#71717A` | Hints, timestamps, index numbers (bump to `#8E8E98` where small contrast needs extra headroom) |

### Semantic Status & Domain Dots (Strict Restraint)
Color is **never** used as a loud gradient or filled card background. It appears strictly as `6px-8px` circular dots, hairline status rings, thin branch icons, or active-path pulse dots:
- `strategy` → `#E4E4E7` (Zinc/Silver)
- `design` → `#A855F7` (Violet)
- `teams` → `#22C55E` (Emerald: Engineering/Live)
- `collab` → `#3B82F6` (Blue: Docs/Sync/Staging)
- `git` → `#F97316` (Orange: Branch/Build)
- `review` → `#EC4899` (Pink: PR Reviews)
- `cicd` → `#EAB308` (Amber: Pipelines/Checks)
- `infra` → `#06B6D4` (Cyan: Cloud/Network/Data)
- `sre` → `#EF4444` (Red: Incidents/Alerts)
- `security` → `#14B8A6` (Teal: AppSec/Compliance)
- `growth` → `#84CC16` (Lime: Analytics/Feedback)

**Pure Monochrome Mode (`[data-mono="true"]`):** Desaturates every semantic indicator into crisp `#FFFFFF` / `#A1A1AA` / `#52525B` tones so the entire UI matches the pure zero-accent aesthetic.

## Semantic Shape Grammar (Graph Nodes)

| Shape | `shape` enum | Represents | Visual Treatment |
| --- | --- | --- | --- |
| **Circle** | `'circle'` | People, Roles, Actors (`CEO`, `PM`, `Frontend Dev`, `SRE`, `On-Call`) | Round icon badge (`border-radius: 9999px`) with double hairline ring + user/dev icon + compact label plate |
| **Sharp Box** | `'box'` | Systems, Pipelines, Repos, Docs, Databases, Infrastructure | Crisp `rounded-[6px]` `1px #333333` rectangle with mono header index + icon + subtitle |
| **Pill** | `'pill'` | Environments (`Preview`, `Staging`, `Prod`), Rituals, Feature Flags, Events | Full capsule (`rounded-full`) with live status dot & mono status tag (`Live`, `Ready`, `Flag`, `Loop`) |
| **Diamond Gate** | `'diamond'` | Quality Gates, Security Scans, Decisions, Go/No-Go, Auto-Rollback | Box featuring a crisp rotated `45deg` diamond badge emblem + dashed gate border + pass/fail tag |

## Typography
- **UI Sans:** `Geist`, system `-apple-system`, `Segoe UI`, sans-serif.
- **Metrics / Code / Shortcuts / Node IDs:** `Geist Mono`, `ui-monospace`, monospace with `font-variant-numeric: tabular-nums`.
- **Keyboard Keycaps (`<kbd>`):** `10px` uppercase `Geist Mono`, `border: 1px solid #333333`, `bg: #111111`, `rounded-[4px]`, crisp padding (`^K`, `ENT`, `ESC`, `F`, `R`).

## Motion Curves (Framer Motion)
- **Snappy UI Switch (tabs, filter pills, `layoutId`):** `{ type: 'spring', stiffness: 460, damping: 36, mass: 0.7 }`
- **Slide-Over Drawer / Panels:** `{ type: 'spring', stiffness: 360, damping: 34 }`
- **Modal Fade/Scale:** `duration: 0.18, ease: [0.22, 1, 0.36, 1]`
- **Flow Pulse Dots:** Constant smooth linear SVG `offset-path` / `animateMotion` (disabled automatically under `prefers-reduced-motion`).
