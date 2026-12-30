# Plain-English Production Engineering Glossary (`docs/GLOSSARY.md`)

Exact markdown mirror of all 49 glossary terms in `src/data/glossary.ts`.

## Planning

- **PRD:** Product Requirements Document explaining what problem we solve, who it is for, success metrics, and what is NOT in scope. *(Analogy: Like an architect’s brief before anyone buys bricks.)*
- **OKRs:** Objectives and Key Results: measurable quarterly targets tying daily engineering tasks to business impact. *(Analogy: Objective: win the league. Key Result: score 2+ goals/game and concede < 1.)*
- **RICE Score:** Prioritization formula: (Reach × Impact × Confidence) ÷ Effort. *(Analogy: Picking which chores give the biggest clean house for the fewest minutes spent.)*
- **RFC:** Request for Comments: a technical proposal shared for team feedback before writing major code. *(Analogy: Posting a road-trip route in the group chat before filling up the tank.)*
- **ADR:** Architecture Decision Record: short immutable log of a key tech choice, alternatives, and rationale. *(Analogy: A captain’s log explaining why the ship turned left 6 months ago.)*
- **Design Tokens:** Named color, spacing, radius, and font variables shared identically between Figma and code. *(Analogy: One master paint swatch book used by both the designer and painter.)*
- **WCAG / A11y:** Web Content Accessibility Guidelines ensuring contrast, keyboard focus, semantics, and screen-reader support. *(Analogy: Building wheelchair ramps and clear signage into every building by default.)*
- **API Contract:** Shared specification (OpenAPI, GraphQL, Protobuf) of exact request/response fields and error codes. *(Analogy: A restaurant menu agreed on before the kitchen and waiters start service.)*
- **AI Spec Pack:** Structured prompt context giving coding agents clear acceptance criteria, file targets, constraints, and verification commands. *(Analogy: Handing a contractor exact blueprints and a checklist instead of saying "make the kitchen nice.")*

## Git & Review

- **Devcontainer:** Containerized local coding setup so every dev gets identical Node/Go/Python/DB versions automatically. *(Analogy: Handing every chef an identically stocked workstation.)*
- **Trunk-Based Dev:** Keeping branches tiny (< 1 to 2 days) and merging frequently straight into main behind feature flags. *(Analogy: Delivering small labeled boxes daily instead of hoarding everything for a chaotic moving day.)*
- **Feature Flag:** A runtime on/off switch in code enabling dark launches, gradual rollouts, and instant kills without redeploying. *(Analogy: A circuit breaker wired into a room so you can flip the lights off instantly.)*
- **Conventional Commits:** Standard commit prefixes like feat:, fix:, refactor:, docs: enabling automated versioning and changelogs. *(Analogy: Labeling shipping boxes with standardized color stickers.)*
- **Git Rebase:** Replaying your branch commits cleanly on top of the latest main commit for linear history. *(Analogy: Moving your sticky notes onto the updated whiteboard draft.)*
- **CODEOWNERS:** A Git file mapping folder paths to owning teams so GitHub auto-requests the right reviewers. *(Analogy: A building directory routing mail straight to the right floor.)*
- **LGTM:** "Looks Good To Me": reviewer approval signaling a PR is safe to merge. *(Analogy: The co-pilot’s "checklist clear" nod before takeoff.)*
- **Merge Queue:** Automated queue that batches approved PRs and re-runs CI on their combined state before merging to main. *(Analogy: An airport runway controller merging planes one by one safely.)*
- **Squash Merge:** Collapsing all messy WIP commits inside a PR into one crisp commit on main. *(Analogy: Turning 12 rough notebook drafts into one clean published chapter.)*

## CI/CD

- **CI / CD:** Continuous Integration (auto-lint, test, build) and Continuous Delivery/Deployment (auto-ship safely to environments). *(Analogy: An automated car assembly line with laser checks at every station.)*
- **Remote Build Cache:** Sharing unchanged build/test outputs across teammates and CI runners (Turborepo/Nx) so jobs skip repeat work. *(Analogy: Reusing baked brownies instead of re-baking the whole tray when only frosting changed.)*
- **Contract Test:** Fast test proving Frontend/Consumer and Backend/Provider still agree on API JSON shapes. *(Analogy: Checking that the plug still fits the wall outlet before shipping the lamp.)*
- **Preview Environment:** A temporary live URL spun up automatically for every single Pull Request and deleted on merge. *(Analogy: A pop-up model apartment built solely for inspection before constructing the tower.)*
- **E2E Test:** End-to-End test driving a real headless browser through critical user flows (login, checkout). *(Analogy: A secret shopper actually buying a coffee to verify the whole café works.)*
- **Canary Deployment:** Routing a small slice of real traffic (1% → 10% → 50% → 100%) to the new version while monitoring error rates. *(Analogy: Letting 10 early diners taste a new recipe before serving all 500 guests.)*
- **Blue-Green Deploy:** Maintaining two identical production stacks and switching router traffic cleanly from Blue (old) to Green (new). *(Analogy: Setting a fresh identical stage backstage and spinning the turntable when ready.)*
- **Eval Harness:** Automated benchmark suite scoring AI outputs, prompts, and agent edits for accuracy, latency, and regressions. *(Analogy: A driving exam with standard cones run every time you tune the car engine.)*

## Security

- **SAST:** Static Application Security Testing: scanning source code for vulnerabilities (SQLi, XSS) without running the app. *(Analogy: A spell-checker specifically hunting for dangerous security phrasing.)*
- **SCA:** Software Composition Analysis: checking npm/pip/go dependencies for known CVEs and license violations. *(Analogy: Checking every imported ingredient for food recalls before cooking.)*
- **SBOM:** Software Bill of Materials: machine-readable list of every library packaged inside your shipped build. *(Analogy: The exact nutrition/ingredients label on packaged food.)*
- **SLSA / Cosign:** Cryptographic signing proving a Docker image really came from your trusted CI pipeline untampered. *(Analogy: A wax seal stamped on an official envelope so nobody can swap the letter.)*
- **DAST:** Dynamic Application Security Testing: probing a running staging app like an attacker to uncover runtime flaws. *(Analogy: Hiring someone to actually rattle your locked doors and windows.)*
- **OAuth2 / OIDC / JWT:** Industry standards for proving user identity (AuthN) and verifying signed permissions (AuthZ). *(Analogy: Your passport proves who you are (OIDC); your boarding pass proves which seat (OAuth2).)*
- **STRIDE:** Threat-modeling framework covering Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation of Privilege. *(Analogy: A home-security walkthrough checking every lock, camera, and back fence.)*
- **Zero Trust / RBAC:** Never trust implicitly; grant users and services the minimum Role-Based Access Control needed. *(Analogy: Hotel keycards only opening your own room, not the entire building.)*
- **Agent Sandbox:** Isolated ephemeral container with no prod secrets and restricted network where autonomous coding agents run safely. *(Analogy: A fenced test kitchen where a new recipe cannot burn down the main restaurant.)*
- **Slopsquatting:** Supply-chain attack where attackers register fake npm/PyPI package names commonly hallucinated by AI tools. *(Analogy: Putting a lookalike fake shop at an address a GPS sometimes mistakenly suggests.)*

## Infra & Data

- **WAF / DDoS Edge:** Web Application Firewall filtering abusive bots, SQLi payloads, and traffic floods before reaching servers. *(Analogy: Airport security screening bags before anyone reaches the boarding gates.)*
- **Idempotency:** Guaranteeing retrying the exact same API request produces the exact same outcome (never double-charging). *(Analogy: Pressing the elevator button 10 times still only summons one elevator.)*
- **Expand-Contract Migration:** Zero-downtime DB change: Add new column → Dual write → Backfill → Read new → Drop old later. *(Analogy: Replacing a highway bridge by building the new lane beside it before tearing down the old one.)*
- **Dead Letter Queue (DLQ):** Side queue catching background jobs that failed repeatedly so engineers can inspect and replay them safely. *(Analogy: The post office holding undeliverable parcels instead of throwing them in the trash.)*
- **IaC (Terraform):** Infrastructure as Code: declaring cloud servers, networks, and databases in reviewed Git files. *(Analogy: A reproducible Lego instruction manual instead of guessing how someone built it by hand.)*

## SRE & Ops

- **OpenTelemetry (OTel):** Open vendor-neutral standard for emitting correlated logs, metrics, and distributed traces across services. *(Analogy: Using one universal tracking barcode across every shipping carrier.)*
- **SLI / SLO / SLA:** SLI = measured health (99.95%), SLO = internal goal (99.9%), SLA = legal customer contract. *(Analogy: Speedometer (SLI), speed limit you aim for (SLO), speeding ticket fine (SLA).)*
- **Error Budget:** Allowed unreliability left inside an SLO (99.9% = ~43m/month). Plenty left? Ship fast! Exhausted? Focus on stability. *(Analogy: A monthly spending allowance balancing fun features against reliability safety.)*
- **SEV-0 .. SEV-3:** Incident urgency scale: SEV-0 total outage/data loss, SEV-1 major user impact, SEV-2 degraded, SEV-3 minor. *(Analogy: Hospital triage tags ensuring heart attacks get seen before paper cuts.)*
- **Incident Commander:** Single coordinator running a war room: delegates debugging & comms instead of typing fixes themselves. *(Analogy: A fire chief directing hoses from outside instead of rushing inside alone.)*
- **Blameless Post-Mortem:** Post-incident review cataloging timeline, root causes, and preventive system fixes: never blaming people. *(Analogy: Aviation safety reports designed to make flying safer for everyone.)*
- **MTTR:** Mean Time To Recovery: average duration from incident start until service is healthy again. *(Analogy: How fast the pit crew changes a flat tire and gets the car back on track.)*

## Growth

- **FinOps:** Cloud financial operations: tracking compute, DB, egress, and AI token costs to eliminate waste. *(Analogy: Turning off lights and right-sizing your electricity plan instead of leaving heaters running empty.)*
