import type { ProductionNode } from '../types/production';

export const NODES_STRATEGY_DESIGN: ProductionNode[] = [
  // Phase 01: Strategy, Product & Discovery (10 nodes)
  {
    id: 'strat-signal',
    phaseId: 'strategy',
    title: 'Customer Signal & Idea',
    shortCode: 'IDEA',
    shape: 'pill',
    icon: 'sparkles',
    statusTag: 'Start',
    tagline: 'User pain, support ticket, revenue ask, or outage.',
    fresherEssential: true,
    order: 1,
    plainSummary: 'Every real feature starts from a problem worth solving: not "let us try a cool library." Signals come from churned users, sales deals, analytics drop-offs, or engineers noticing slow bottlenecks.',
    who: ['pm', 'support', 'ceo'],
    juniorTask: 'Share user pain or confusing DX friction you spot while testing or reading tickets.',
    seniorTask: 'Separate loud one-off requests from systemic customer pain worth months of effort.',
    whyItMatters: 'Building solutions without a validated problem wastes months of engineering time and bloats the product.',
    fresherMistakes: [
      'Falling in love with a technical solution before confirming users actually have the problem.',
      'Assuming a single customer comment represents every user.',
    ],
    artifact: {
      label: 'Signal Intake (#product-signals)',
      language: 'markdown',
      code: `**Signal:** 38% of checkout drop-offs happen on mobile dark mode
**Source:** Support tag #ui-glare (19 tickets) + PostHog funnel
**Quote:** "Pay button contrast is unreadable at night."`,
    },
    glossaryIds: ['prd'],
    tools: ['Intercom', 'Zendesk', 'PostHog', 'Slack'],
  },
  {
    id: 'strat-ceo',
    phaseId: 'strategy',
    title: 'CEO / Founder / Exec',
    shortCode: 'CEO',
    shape: 'circle',
    icon: 'crown',
    statusTag: 'Role',
    tagline: 'Sets annual vision, budget, and top company bets.',
    fresherEssential: true,
    order: 2,
    plainSummary: 'Executives decide *which mountain the company is climbing* this year: funding, market positioning, and the non-negotiable bets every department aligns behind.',
    who: ['ceo'],
    juniorTask: 'Attend all-hands meetings and connect your sprint ticket back to the top company bet.',
    seniorTask: 'Translate fuzzy executive goals into concrete reliability, cost, and delivery constraints.',
    whyItMatters: 'Without clear leadership bets, teams pull in opposite directions and ship conflicting features.',
    fresherMistakes: [
      'Treating business strategy as "someone else’s problem": context helps you make smarter code trade-offs.',
      'Building gold-plated abstractions for a feature marked experimental.',
    ],
    artifact: {
      label: 'Annual Vision Memo',
      language: 'markdown',
      code: `# 2027 Company Bets
1. Cut checkout abandonment by 20%
2. Reach 99.95% payment availability
3. Win 50 SOC2 enterprise accounts`,
    },
    glossaryIds: ['okr'],
    tools: ['Notion', 'All-Hands', 'Board Deck'],
  },
  {
    id: 'strat-cpo',
    phaseId: 'strategy',
    title: 'CPO / VP Product',
    shortCode: 'CPO',
    shape: 'circle',
    icon: 'target',
    statusTag: 'Role',
    tagline: 'Owns product portfolio, pricing & roadmap bets.',
    fresherEssential: false,
    order: 3,
    plainSummary: 'The CPO guards the product roadmap across all squads, ensuring pricing, packaging, and feature sequencing match customer value and business growth.',
    who: ['cpo', 'ceo'],
    juniorTask: 'Understand target personas and tier boundaries (Free vs Pro vs Enterprise).',
    seniorTask: 'Align multi-quarter technical platform investments with upcoming roadmap milestones.',
    whyItMatters: 'Prevents squads from building duplicate features or pricing-broken user flows.',
    fresherMistakes: [
      'Hardcoding plan limits instead of reading entitlement flags from billing config.',
      'Assuming every user has Enterprise features enabled.',
    ],
    artifact: {
      label: 'Portfolio Bet Summary',
      language: 'markdown',
      code: `Bet: Express Checkout v2
Target Tier: Free + Pro + Enterprise
Kill Metric: < 1% lift after 30 days → revert & sunset`,
    },
    glossaryIds: ['okr', 'rice'],
    tools: ['Productboard', 'Amplitude', 'Linear'],
  },
  {
    id: 'strat-pm',
    phaseId: 'strategy',
    title: 'Product Manager (PM)',
    shortCode: 'PM',
    shape: 'circle',
    icon: 'briefcase',
    statusTag: 'Role',
    tagline: 'Turns problems into PRDs, scope & release plans.',
    fresherEssential: true,
    order: 4,
    plainSummary: 'Your squad’s PM answers *what* we are building and *why* now: while engineers own *how* to build it safely and fast.',
    who: ['pm'],
    juniorTask: 'Ask your PM clarifying questions about edge cases BEFORE you start coding a ticket.',
    seniorTask: 'Propose smaller MVP slices so the squad ships value in 1 week instead of 6.',
    whyItMatters: 'Clear product ownership eliminates thrash, mid-sprint reversals, and silent requirement gaps.',
    fresherMistakes: [
      'Silently inventing UX behavior when the ticket is ambiguous instead of asking the PM.',
      'Shipping a feature without alerting the PM to update launch docs or analytics.',
    ],
    artifact: {
      label: 'PM ↔ Dev Scope Check',
      language: 'text',
      code: `@pm quick edge-case check on ENG-412:
If user has an expired coupon AND clicks Apple Pay,
should we block checkout or auto-drop the coupon with a toast?`,
    },
    glossaryIds: ['prd', 'rice'],
    tools: ['Linear', 'Jira', 'Notion', 'Slack'],
  },
  {
    id: 'strat-okrs',
    phaseId: 'strategy',
    title: 'OKRs & Quarterly Roadmap',
    shortCode: 'OKR',
    shape: 'box',
    icon: 'compass',
    statusTag: 'Plan',
    tagline: 'Measurable targets guiding every squad’s quarter.',
    fresherEssential: false,
    order: 5,
    plainSummary: 'OKRs tie every team’s work to measurable numbers: not vague "build stuff." Example: Objective = "Fast Checkout", Key Result = "p95 API latency under 180ms."',
    who: ['ceo', 'cto', 'cpo', 'pm', 'em'],
    juniorTask: 'Read your squad’s 3 quarterly OKRs so you know what "winning" looks like.',
    seniorTask: 'Flag when tech debt or infra limits block a Key Result early in the quarter.',
    whyItMatters: 'Gives teams autonomy to say "no" to distracting side quests that do not move the needle.',
    fresherMistakes: [
      'Confusing output ("shipped 12 PRs") with outcome ("cut errors by 40%").',
      'Ignoring metrics after launch.',
    ],
    artifact: {
      label: 'Squad OKR YAML',
      language: 'yaml',
      code: `quarter: 2027-Q1
objective: Frictionless Checkout Experience
key_results:
  - metric: mobile_checkout_conversion
    from: 61.2%
    target: 70.0%
  - metric: checkout_api_p95_ms
    from: 420
    target: 180`,
    },
    glossaryIds: ['okr'],
    tools: ['Notion', 'Lattice', 'Linear Roadmaps'],
  },
  {
    id: 'strat-research',
    phaseId: 'strategy',
    title: 'User Research & Discovery',
    shortCode: 'RSCH',
    shape: 'box',
    icon: 'search',
    statusTag: 'Discover',
    tagline: 'Interviews, session replays & funnel analysis.',
    fresherEssential: false,
    order: 6,
    plainSummary: 'Before investing engineering sprints, PMs and Designers interview real users and inspect session replays to confirm the pain is real and reproducible.',
    who: ['pm', 'designer', 'data'],
    juniorTask: 'Watch 2 real customer session replays when joining a squad: it builds huge empathy.',
    seniorTask: 'Bring quantitative telemetry constraints (latency, volume, edge devices) to discovery.',
    whyItMatters: 'Cheaper to invalidate a bad assumption in 2 user calls than in 2 months of React/Go code.',
    fresherMistakes: [
      'Only testing with fast laptops on office fiber Wi-Fi.',
      'Assuming users read every tooltip and label carefully.',
    ],
    artifact: {
      label: 'Discovery Finding',
      language: 'markdown',
      code: `- 7/10 mobile users missed the secondary "Apply Promo" link
- Average session time before drop-off: 14s
- Hypothesis: Inline promo field + dark surface contrast lifts completion`,
    },
    glossaryIds: ['prd'],
    tools: ['Maze', 'Dovetail', 'PostHog', 'Hotjar'],
  },
  {
    id: 'strat-prd',
    phaseId: 'strategy',
    title: 'PRD (Product Spec)',
    shortCode: 'PRD',
    shape: 'box',
    icon: 'file-text',
    statusTag: 'Doc',
    tagline: 'Defines problem, scope, metrics & explicit non-goals.',
    fresherEssential: true,
    order: 7,
    plainSummary: 'A PRD is the single source of truth describing *what* we ship, *why*, *acceptance criteria*, and critically *non-goals* (what we are NOT building right now).',
    who: ['pm', 'designer', 'em'],
    juniorTask: 'Read the PRD top-to-bottom before coding and comment on anything unclear or risky.',
    seniorTask: 'Check non-goals, privacy/security impact, rollout plan, and legacy migration needs.',
    whyItMatters: 'Prevents scope creep, mismatched expectations, and "wait, I thought it also did X" surprises.',
    fresherMistakes: [
      'Skipping the Non-Goals section and accidentally over-building extra features.',
      'Coding off a verbal Slack summary instead of the written PRD.',
    ],
    artifact: {
      label: 'Minimal PRD Template',
      language: 'markdown',
      code: `## Problem
Mobile dark-mode checkout users face poor contrast & 2 extra taps.
## Goals
- Increase mobile conversion +4%
- WCAG AA contrast (≥ 4.5:1)
## Non-Goals (Out of Scope)
- No new payment provider in v1
- No currency selector redesign`,
    },
    glossaryIds: ['prd'],
    tools: ['Notion', 'Confluence', 'Google Docs'],
  },
  {
    id: 'strat-backlog',
    phaseId: 'strategy',
    title: 'Backlog & RICE Prioritization',
    shortCode: 'RICE',
    shape: 'box',
    icon: 'list-checks',
    statusTag: 'Queue',
    tagline: 'Ranks tickets by Reach × Impact × Confidence ÷ Effort.',
    fresherEssential: true,
    order: 8,
    plainSummary: 'Companies always have 10× more ideas than engineers. Backlogs rank work transparently so teams tackle the highest-value, realistic items first.',
    who: ['pm', 'em'],
    juniorTask: 'Pick well-scoped "good first" or small (1 to 2pt) tickets at the top of the ready column.',
    seniorTask: 'Provide honest effort estimates including tests, migrations, docs, and rollout risk.',
    whyItMatters: 'Keeps squads working on the right thing instead of whoever shouts loudest in Slack.',
    fresherMistakes: [
      'Estimating only "time to write happy-path code" and forgetting tests, PR review, and QA.',
      'Starting a ticket buried in Icebox without checking priority.',
    ],
    artifact: {
      label: 'RICE Scoring Formula',
      language: 'text',
      code: `Reach      = 12,000 users/month
Impact     = 2.0 (High)
Confidence = 0.8 (80%)
Effort     = 1.5 person-weeks
RICE Score = (12000 * 2.0 * 0.8) / 1.5 = 12,800`,
    },
    glossaryIds: ['rice'],
    tools: ['Linear', 'Jira', 'Shortcut'],
  },
  {
    id: 'strat-rfc',
    phaseId: 'strategy',
    title: 'Tech RFC & ADR',
    shortCode: 'RFC',
    shape: 'box',
    icon: 'file-code',
    statusTag: 'Doc',
    tagline: 'Architecture proposal & decision log before big code.',
    fresherEssential: true,
    order: 9,
    plainSummary: 'For anything risky (new database, payment flow, shared library), engineers write a 1 to 3 page RFC describing the design, alternatives rejected, failure modes, and rollout plan. Final choices are frozen as short ADRs.',
    who: ['staff', 'be', 'fe', 'appsec'],
    juniorTask: 'Read RFCs and ask genuine "what happens if X fails?" questions: fresh eyes catch blind spots.',
    seniorTask: 'Author RFCs with clear trade-offs, rollback plans, cost estimates, and SLO impact.',
    whyItMatters: 'Fixing an architectural mistake on a Google Doc takes 20 minutes; fixing it in production takes 2 months.',
    fresherMistakes: [
      'Writing a 10-page novel nobody reads: keep RFCs crisp with a TL;DR and diagram.',
      'Only presenting one option with zero trade-offs considered.',
    ],
    artifact: {
      label: 'docs/adr/004-idempotent-checkout.md',
      language: 'markdown',
      code: `# ADR-004: Idempotency Keys for Checkout POST
Status: Accepted
Context: Double-taps & mobile retries risk double charges.
Decision: Require UUID Idempotency-Key header stored in Redis (24h TTL).
Consequence: Safe client retries; +2ms Redis lookup latency.`,
    },
    glossaryIds: ['rfc', 'adr', 'idempotency'],
    tools: ['GitHub Markdown', 'Notion', 'Excalidraw'],
  },
  {
    id: 'strat-gate',
    phaseId: 'strategy',
    title: 'Scope & Go/No-Go Gate',
    shortCode: 'GO?',
    shape: 'diamond',
    icon: 'split',
    statusTag: 'Gate',
    tagline: 'Approve build, shrink scope, or kill bet early.',
    fresherEssential: true,
    order: 10,
    plainSummary: 'A fast checkpoint confirming PRD, rough tech feasibility, legal/privacy flags, and capacity all line up before assigning sprints.',
    who: ['pm', 'em', 'staff', 'designer'],
    juniorTask: 'Confirm you understand the "Definition of Done" before moving the ticket to In Progress.',
    seniorTask: 'Push back politely when deadlines ignore security, reliability, or testing effort.',
    whyItMatters: 'Stopping a half-baked project early protects team morale and customer reliability.',
    fresherMistakes: [
      'Starting implementation while major open questions remain unresolved in the PRD.',
      'Saying "yes" to impossible timelines without surfacing risks.',
    ],
    artifact: {
      label: 'Ready-for-Dev Checklist',
      language: 'markdown',
      code: `[x] PRD goals & non-goals locked
[x] Figma desktop + mobile states approved
[x] API contract agreed & auth scope checked
[x] Analytics events & rollback flag named`,
    },
    glossaryIds: ['prd', 'rfc'],
    tools: ['Linear', 'Notion', 'Slack'],
  },

  // Phase 02: Design & UX Systems (8 nodes)
  {
    id: 'des-designer',
    phaseId: 'design',
    title: 'Product Designer (UX/UI)',
    shortCode: 'UX',
    shape: 'circle',
    icon: 'palette',
    statusTag: 'Role',
    tagline: 'Crafts flows, visual hierarchy & interaction states.',
    fresherEssential: true,
    order: 1,
    plainSummary: 'Designers balance user clarity, brand restraint, accessibility, and engineering reuse so products feel effortless and coherent.',
    who: ['designer'],
    juniorTask: 'Pair closely with your designer during implementation: share preview links early.',
    seniorTask: 'Co-design reusable component APIs instead of one-off custom CSS overrides.',
    whyItMatters: 'Good UX reduces support tickets, onboarding friction, and user errors dramatically.',
    fresherMistakes: [
      'Eyeballing spacing or colors instead of reading exact tokens from Figma Dev Mode.',
      'Only building the happy-path layout and ignoring long names or empty lists.',
    ],
    artifact: {
      label: 'Designer ↔ FE Handoff Ping',
      language: 'text',
      code: `Hey @designer: Preview is live for ENG-412:
https://preview-pr-412.app.dev/checkout
Could you verify dark-mode button contrast & mobile sheet spacing?`,
    },
    glossaryIds: ['design-tokens'],
    tools: ['Figma', 'Storybook', 'Loom'],
  },
  {
    id: 'des-tokens',
    phaseId: 'design',
    title: 'Design System & Tokens',
    shortCode: 'TOKN',
    shape: 'box',
    icon: 'layers',
    statusTag: 'System',
    tagline: 'Shared colors, spacing, type & accessible primitives.',
    fresherEssential: true,
    order: 2,
    plainSummary: 'Instead of picking random hex codes on every page, companies share CSS/Figma tokens (`--bg-surface`, `--border-grid`) and tested UI primitives (`Button`, `Dialog`, `Input`).',
    who: ['designer', 'fe'],
    juniorTask: 'Always reuse existing design-system components before inventing custom controls.',
    seniorTask: 'Version tokens cleanly and enforce semantic naming (`--surface-danger` vs `--red-500`).',
    whyItMatters: 'Makes dark/light theming instant, guarantees visual consistency, and speeds up every squad.',
    fresherMistakes: [
      'Hardcoding `#121212` or `15px` magic numbers instead of existing system tokens.',
      'Copying a component file instead of extending its shared variant prop.',
    ],
    artifact: {
      label: 'tokens.css (Geist style)',
      language: 'css',
      code: `:root {
  --bg-void: #000000;
  --bg-surface: #111111;
  --border-grid: #333333;
  --cta-bg: #ffffff;
  --cta-text: #000000;
}`,
    },
    glossaryIds: ['design-tokens'],
    tools: ['Figma Variables', 'Style Dictionary', 'Storybook', 'Tailwind'],
  },
  {
    id: 'des-proto',
    phaseId: 'design',
    title: 'Wireframes & Prototype',
    shortCode: 'PRTO',
    shape: 'box',
    icon: 'layout',
    statusTag: 'Design',
    tagline: 'Clickable screens covering happy, empty & error states.',
    fresherEssential: true,
    order: 3,
    plainSummary: 'Interactive mockups let teams click through a flow before writing code: catching awkward navigation, missing loading states, or wordy forms early.',
    who: ['designer', 'pm'],
    juniorTask: 'Inspect ALL 5 UI states: Ideal, Loading/Skeleton, Empty, Error, and Overflow text.',
    seniorTask: 'Flag interactions that hurt performance, accessibility, or mobile thumb reach.',
    whyItMatters: 'Prototyping takes hours; rebuilding a shipped React flow takes weeks.',
    fresherMistakes: [
      'Forgetting keyboard focus, hover, disabled, and loading spinner states.',
      'Assuming every username is 8 characters with no truncation edge cases.',
    ],
    artifact: {
      label: '5-State UI Matrix',
      language: 'text',
      code: `1. Loading  → 1px skeleton placeholder (no layout shift)
2. Empty    → Helpful message + primary CTA button
3. Ideal    → Crisp table/cards with tabular-nums
4. Error    → Plain-English message + Retry button
5. Overflow → Long email wraps/truncates safely`,
    },
    glossaryIds: ['design-tokens'],
    tools: ['Figma Prototyping', 'Framer', 'Excalidraw'],
  },
  {
    id: 'des-usability',
    phaseId: 'design',
    title: 'Usability Testing',
    shortCode: 'UX-T',
    shape: 'box',
    icon: 'eye',
    statusTag: 'Test',
    tagline: '5 real users try completing tasks without coaching.',
    fresherEssential: false,
    order: 4,
    plainSummary: 'Watching 5 real users silently try the prototype uncovers ~85% of major UX confusion immediately.',
    who: ['designer', 'pm'],
    juniorTask: 'Observe quietly without defending the UI when a user gets confused.',
    seniorTask: 'Turn recurring usability friction into systematic component improvements.',
    whyItMatters: 'Engineers know the product too well to spot confusing labels or hidden controls.',
    fresherMistakes: [
      'Leading the user ("now click the button on the top right") during testing.',
      'Dismissing user confusion as "they just didn’t read."',
    ],
    artifact: {
      label: 'Task Success Log',
      language: 'text',
      code: `Task: "Switch checkout to dark mode & apply coupon"
Pass: 5/5   Avg Time: 11s
Note: 2 users expected Enter key to apply coupon immediately.`,
    },
    glossaryIds: ['wcag'],
    tools: ['Maze', 'UserTesting', 'Zoom'],
  },
  {
    id: 'des-crit',
    phaseId: 'design',
    title: 'Design Critique Ritual',
    shortCode: 'CRIT',
    shape: 'pill',
    icon: 'message-square',
    statusTag: 'Ritual',
    tagline: 'Peer design review checking clarity & system cohesion.',
    fresherEssential: false,
    order: 5,
    plainSummary: 'A short weekly session where designers and partner engineers critique flows against user goals, brand voice, and existing patterns.',
    who: ['designer', 'pm', 'fe'],
    juniorTask: 'Bring screenshots of tricky responsive edge cases to get fast visual alignment.',
    seniorTask: 'Spot inconsistencies across different product surfaces before they fragment UX.',
    whyItMatters: 'Keeps 10 different squads feeling like one coherent company product.',
    fresherMistakes: [
      'Treating design feedback personally instead of as goal-oriented craft.',
      'Waiting until after merge to show the UI to anyone.',
    ],
    artifact: {
      label: 'Critique Feedback Frame',
      language: 'text',
      code: `Goal: One-tap checkout on mobile
Observation: Two white CTAs compete visually
Suggestion: Keep "Pay Now" inverted white; demote "Cancel" to 1px outline`,
    },
    glossaryIds: ['design-tokens'],
    tools: ['Figma Comments', 'Slack', 'Loom'],
  },
  {
    id: 'des-a11y',
    phaseId: 'design',
    title: 'Accessibility (WCAG) Gate',
    shortCode: 'A11Y',
    shape: 'diamond',
    icon: 'accessibility',
    statusTag: 'Gate',
    tagline: 'Contrast ≥ 4.5:1, keyboard nav, ARIA & screen readers.',
    fresherEssential: true,
    order: 6,
    plainSummary: 'Verifies everyone: including keyboard-only users, low-vision readers, and screen-reader users: can operate every control comfortably.',
    who: ['designer', 'fe', 'qa'],
    juniorTask: 'Use native `<button>`, `<dialog>`, `<label>`, high contrast, and test with Tab/Shift+Tab.',
    seniorTask: 'Enforce axe-core checks in CI and audit focus traps, live regions, and reduced motion.',
    whyItMatters: 'Makes products usable for 1B+ people, improves SEO/keyboard UX, and avoids legal risk.',
    fresherMistakes: [
      'Writing `<div onClick={...}>` instead of `<button>` (breaks keyboard + screen readers).',
      'Removing `outline: none` without adding a crisp `:focus-visible` ring.',
    ],
    artifact: {
      label: 'Quick A11y Audit Checklist',
      language: 'markdown',
      code: `[x] Text contrast ≥ 4.5:1 (UI borders ≥ 3:1)
[x] Every icon button has aria-label
[x] Dialog closes on Esc & returns focus
[x] prefers-reduced-motion disables flow dots`,
    },
    glossaryIds: ['wcag'],
    tools: ['axe DevTools', 'VoiceOver', 'Lighthouse'],
  },
  {
    id: 'des-handoff',
    phaseId: 'design',
    title: 'Design Handoff & Specs',
    shortCode: 'SPEC',
    shape: 'box',
    icon: 'layers',
    statusTag: 'Handoff',
    tagline: 'Annotated breakpoints, motion curves & token specs.',
    fresherEssential: true,
    order: 7,
    plainSummary: 'Packages approved designs with exact spacing tokens, responsive rules (mobile → tablet → desktop), exported SVGs, copy, and animation timing.',
    who: ['designer', 'fe', 'mobile'],
    juniorTask: 'Walk through the handoff frame for 10 minutes with the designer to spot missing assets early.',
    seniorTask: 'Double-check SVG optimization, font loading CLS impact, and dark/high-contrast parity.',
    whyItMatters: 'Cuts back-and-forth PR rework in half and ensures pixel-crisp builds on the first pass.',
    fresherMistakes: [
      'Downloading huge 4MB PNGs instead of crisp SVGs or WebP/AVIF optimized assets.',
      'Forgetting tablet/small-laptop breakpoints (1024px-1280px).',
    ],
    artifact: {
      label: 'Motion & Spec Note',
      language: 'json',
      code: `{
  "drawer": { "type": "spring", "stiffness": 360, "damping": 34 },
  "border": "1px solid var(--border-grid)",
  "breakpoints": ["375px", "768px", "1280px", "1440px"]
}`,
    },
    glossaryIds: ['design-tokens'],
    tools: ['Figma Dev Mode', 'Zeplin', 'Storybook'],
  },
  {
    id: 'des-qa-gate',
    phaseId: 'design',
    title: 'Design QA Sign-off',
    shortCode: 'D-QA',
    shape: 'diamond',
    icon: 'check-circle',
    statusTag: 'Gate',
    tagline: 'Designer inspects live PR preview before merge.',
    fresherEssential: true,
    order: 8,
    plainSummary: 'Before shipping a visual change, the designer opens the live ephemeral PR Preview URL and checks real fonts, real data, hover states, and responsiveness.',
    who: ['designer', 'fe', 'qa'],
    juniorTask: 'Fix visual nits cleanly in one follow-up commit and reply with updated screenshots.',
    seniorTask: 'Use automated visual regression snapshots (Chromatic/Playwright) to catch silent drift.',
    whyItMatters: 'Catches ugly clipping, wrong font weights, and dark-mode contrast glitches before customers do.',
    fresherMistakes: [
      'Saying "looks fine on my 27-inch monitor" without checking 375px mobile width.',
      'Merging a UI PR before visual sign-off when layout changed.',
    ],
    artifact: {
      label: 'Design QA Comment',
      language: 'markdown',
      code: `Design QA on preview-pr-412:
- ✅ Desktop spacing & Geist Mono tabular metrics match spec
- ⚠️ Mobile button wraps onto 2 lines at 375px → add whitespace-nowrap
- ✅ Approved once fixed!`,
    },
    glossaryIds: ['ephemeral-env', 'wcag'],
    tools: ['Vercel Previews', 'Chromatic', 'Playwright'],
  },
];
