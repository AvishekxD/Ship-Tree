# ShipTree: A to Z Tech Company Engineering Tree

An interactive, blazing-fast visual map of how real software engineering companies ship code from **idea to production and back**: built specifically for **junior developers, freshers, students, and AI coding agents** who want to see the *entire* system without missing a single piece.

> **Design Aesthetic:** Vercel Geist monochrome design system: `#000000` pitch canvas (60% void), `1px #333333` exposed grid lines (30% structure), `#FFFFFF` inverted pills (10% CTA), tiny semantic status signals (toggleable to pure monochrome), and `Geist Sans` + `Geist Mono` tabular metrics.

---

## What's Inside

- **12 A to Z Production Phases (126 nodes, 159 directed connections):**
  1. Strategy, Product & Discovery (`PRD`, `OKRs`, `RFC`, `ADR`, Scope Gate)
  2. Design & UX Systems (`Design Tokens`, `Prototype`, `WCAG Audit`, `Design QA`)
  3. Org Structure & Engineering Roles (`CTO`, `EM`, `Staff`, `FE`, `BE`, `Mobile`, `Platform`, `SRE`, `QA`, `Data/ML`, `AppSec`)
  4. Cross-Team Collaboration & Rituals (`Sprint Planning`, `Standup`, `ARB`, `API Contract Sync`, `Retro`)
  5. Local Dev & Git Workflow (`Devcontainer`, `Trunk-Based`, `Feature Flags`, `Husky`, `Conventional Commits`, `Rebase`)
  6. Code Review & PR Lifecycle (`PR Template`, `CODEOWNERS`, `Review Checklist`, `Merge Queue`, `Squash Merge`)
  7. Full CI/CD Pipeline (`Lint/Type`, `Unit/Int/Contract/E2E`, `SAST/SCA/SBOM`, `Cosign/SLSA`, `Preview`, `Staging`, `Canary`, `Blue-Green`, `Auto-Rollback`)
  8. Production Infra, Cloud & Data (`DNS/CDN/WAF`, `API Gateway`, `OAuth2/OIDC`, `K8s/Serverless`, `Expand-Contract Migrations`, `Redis`, `Kafka`, `Terraform`)
  9. Observability, SRE & Incidents (`OTel Logs/Metrics/Traces`, `SLI/SLO/Error Budget`, `PagerDuty`, `SEV-0..3`, `War Room`, `Blameless Post-Mortem`)
  10. Security, Compliance & Governance (`STRIDE`, `Zero Trust`, `Key Rotation`, `Renovate`, `Pen Test`, `SOC2/GDPR/HIPAA`, `DR Drills`)
  11. Post-Release, Growth & Feedback Loop (`Changelog`, `Analytics`, `A/B Tests`, `T1->T3 Escalation`, `Tech Debt`, `FinOps`, `Deprecation`)
  12. AI Coding Agents in Production (`AI Spec`, `Guardrails`, `Coding Agent`, `Sandbox Branch`, `Eval Harness`, `Slopsquatting Gate`, `Diff Scope Check`, `Human Review`, `Telemetry Loop`)
- **4 Interactive Tree Styles + Orthogonal Routing:** Switch live with animated Framer Motion transitions between **Horizontal Pipeline**, **Vertical Cascade**, **Radial Mind Map** (with sector focus around `ShipTree Core`), and **Org Pyramid**, plus `Curve` / `90°` edge routing, live `Idea`/`PR Commit`/`SEV-1` packet trace simulator, Cinematic Journey auto-play, Vim navigation (`J`/`K` nodes, `H`/`L` phases, `M` Core), and viewport frustum culling.
- **Company Size, Role Track & Case-Study Lenses:** Toggle `Startup` / `Scale-up` / `Enterprise`, 7 `Day in My Life` role tracks (`Jr FE`, `Jr BE`, `SRE`, `QA`, `Design`, `AI Eng`), and 4 real archetypes (`Solo Indie SaaS`, `Early YC Team`, `High-Scale Payments`, `Hyper-Scale Cloud`).
- **Dual Theme, Fonts, Languages & Exports:** Geist **Dark** and **Light** modes, **Pure Monochrome**, **High Contrast**, font legibility presets (`Geist`, `Mono`, `Readable`), multi-language / Simple English (`EN`, `Easy`, `HI`, `ES`, `JA`), **A0 Poster SVG Export**, **Team Blueprint `.json` Export/Import**, **Mastery `.md` Export**, and **URL Deep-Linking**.
- **Semantic Shape Language:** Circles (People/Roles), Sharp Boxes (Systems/Pipelines/Artifacts), Pills (Environments/Rituals/Flags), Diamonds (Decision & Quality Gates) with user, developer, server, shield, and git icons.
- **5 Interactive Views:**
  - `Graph`: Infinite pan/zoom A to Z tree canvas with Framer Motion animated flow pulses, camera presets, collapsible phases, lineage spotlighting, and **Fresher Essentials Mode**.
  - `Walkthrough`: 16-step guided story following one real feature (*"One-Click Dark Mode Checkout"*) from customer signal to live canary rollout and feedback loop.
  - `Teams & RACI`: Engineering Org Tree, Career Ladder (`Intern → Principal / EM`), and interactive Cross-Team RACI Responsibility Matrix.
  - `Labs & Sim`: 11 interactive tools: **CI/CD Pipeline Runner**, **4 Branching SEV-1 Drills**, **PR Bug-Spotter**, **YAML Generator**, **Git Strategy Comparator**, **HTTP Request Trace**, **Zero-Downtime DB Migration**, **Git CLI Sandbox**, **SLO & Error Budget Calc**, **Post-Mortem Writer**, and **Pipeline Drag-and-Drop Quiz**.
  - `Glossary & Docs`: Searchable 49-term fresher glossary, **40-question Flashcard Quiz**, 12-item First 90 Days roadmap, `Export Mastery .md`, and quick reference guides.
- **Command Palette (`Ctrl+K` / `Cmd+K`):** Jump to any node, role, phase, glossary term, tree style, company size lens, or theme toggle instantly.
- **Progress Persistence:** Mark nodes as learned directly inside the Inspector Drawer (persisted locally in `localStorage`).

---

## Quick Start

```bash
npm install
npm run dev
```

Build & verify production bundle:

```bash
npm run build
npm run preview
```

---

## Tech Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Build & HMR | Vite 6 + TypeScript 5 | Sub-second cold start, lazy-loaded routes, tiny chunks |
| UI | React 19 | Modern concurrent rendering + `React.lazy` code-splitting |
| Styling | Tailwind CSS v4 | Zero-runtime utilities + dark/light/mono CSS tokens |
| Motion | Framer Motion 12 | GPU-accelerated spring drawers, `layoutId` pills, SVG flow pulses |
| Icons | Lucide React | Crisp thin-stroke monochrome developer/user/system icons |
| Typography | Geist Sans & Geist Mono | Bundled locally via `@fontsource` (zero CDN requests) |
| Testing & Lint | Vitest 5 + Biome 2 | Fast graph integrity/hygiene tests + Rust linter/formatter |
| Offline & CI | `vite-plugin-pwa` + GitHub Actions | Installable offline PWA + automated lint/type/test/build CI |

---

## Documentation Map

### `/docs`: Engineering & Learning Docs
- [docs/README.md](docs/README.md): Documentation hub index
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): Graph engine, layout math, state flow & performance budget
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): Vercel Geist palette, shape grammar, typography & motion specs
- [docs/SCHEMA_GUIDE.md](docs/SCHEMA_GUIDE.md): How to add nodes, edges, roles, glossary terms & walkthrough steps
- [docs/JUNIOR_GUIDE.md](docs/JUNIOR_GUIDE.md): Fresher onboarding path, Day-1 tips & survival etiquette
- [docs/ROADMAP.md](docs/ROADMAP.md): Phased roadmap from v0.1 MVP to v1.0
- [docs/GLOSSARY.md](docs/GLOSSARY.md): Plain-English A to Z engineering glossary
- [docs/CONTRIBUTION_GUIDE.md](docs/CONTRIBUTION_GUIDE.md): Git, branch, commit & PR conventions for this repo
- [docs/CHANGELOG.md](docs/CHANGELOG.md): Detailed Keep-a-Changelog history

### `/agent`: AI Agent Workspace
- [agent/README.md](agent/README.md): Agent operating manual & non-negotiable guardrails
- [agent/CONTEXT.md](agent/CONTEXT.md): 30-second orientation guide for any incoming agent
- [agent/TASKS.md](agent/TASKS.md): Living task board (Done / Active / Planned / Icebox)
- [agent/BRAINSTORM.md](agent/BRAINSTORM.md): Brainstormed ideas, improvements & gap analysis
- [agent/AGENTS_MAP.md](agent/AGENTS_MAP.md): Multi-agent roles, ownership boundaries & handoff rules

---

## License

MIT: built as an open learning blueprint for software engineers.
