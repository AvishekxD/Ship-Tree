# Junior & Fresher Onboarding Guide (`docs/JUNIOR_GUIDE.md`)

Feeling overwhelmed when joining your first tech company? **Every senior engineer felt the exact same way on Day 1.** Production software feels chaotic only because nobody shows you the whole map at once.

## How to Use This Tree Without Overloading Your Brain

### Step 1: Turn ON `Fresher Mode`
Click **Fresher Mode** in the sidebar (or press `Ctrl+K` → `Toggle Fresher Mode`). This keeps only the 80 essential core nodes bright so you see the exact straight-line backbone first:

```text
Idea → PRD → Design → Ticket → Branch → Code + Tests → PR & Review
  → CI Checks → Preview / Staging → Prod Deploy → Monitoring → Feedback
```

### Step 2: Walk Through One Real Feature (`Walkthrough` Tab)
Open the **Walkthrough** tab and step through **"One-Click Dark Mode Checkout"** from step 01 to step 16. You will see the exact Slack messages, Git commands, PR reviews, CI YAML, canary rollouts, and incidents that happen along the way.

### Step 3: Run the Safe Simulator (`Simulator` Tab)
Before pushing your first real PR or joining your first on-call rotation:
1. Run the **CI/CD Pipeline Simulator**: try triggering a lint/test failure or a review request to see how normal failure loops work! (Failures in CI are *good*: CI exists to protect humans.)
2. Run the **SEV-1 Incident War Room**: watch how calm teams prioritize *mitigating user pain first* (rollback / feature flag kill) before hunting for root cause.

## Your First 30 Days Cheat Sheet

### Day 1: Setup & First Tiny PR
- Clone the repo, run the local devcontainer/Docker setup, verify tests pass locally.
- Fix a tiny typo or README line and push it through the *full* branch → PR → CI → review → merge loop. Learning the pipeline beats memorizing code on Day 1.

### Week 1: Master the Core Habits
- **Small PRs win:** Aim for `< 250` lines changed. Huge PRs get skimmed; small PRs get real feedback and merge fast.
- **Read CI errors from the top:** The first error usually causes the next five.
- **Ask "blocked" early:** Spend 25 to 30 minutes stuck, write down what you already tried, then ask in the public squad channel (never hoard blockers in silent DMs).

### Month 1: Think Like a Production Engineer
- Wrap risky UI/API changes behind a **Feature Flag**.
- Check **logs, metrics, and error dashboards** right after your deploy hits prod.
- Review your teammates' PRs too! Asking genuine questions like *"Wait, why does this retry 3 times?"* helps seniors catch bugs and helps you learn 3× faster.
- Never force-push (`git push --force`) to `main`: and always use `--force-with-lease` on your own feature branches after rebasing.

## Golden Rule of Blameless Engineering
If a bug reaches production and breaks things, **good engineering teams do not blame the junior**: they ask *"Which automated test, lint rule, gate, or rollback check failed to catch this?"*
