# Contribution Guide (`docs/CONTRIBUTION_GUIDE.md`)

We practice the exact workflow taught by **ShipTree**.

## 1. Branching
Use short-lived branches off `main`:
- `feat/<short-name>`: new UI views, nodes, simulators
- `fix/<short-name>`: bug fixes, broken edges, layout glitches
- `docs/<short-name>`: updates to `docs/` or `agent/`
- `content/<phase>`: adding or improving node breakdowns and artifacts

## 2. Conventional Commits
```text
feat(cicd): add cosign provenance verification node
fix(canvas): prevent wheel zoom hijack inside inspector drawer
docs(junior): expand week-1 PR etiquette checklist
```

## 3. Pull Request Checklist
- [ ] Small, focused diff (`< 400` lines preferred)
- [ ] Follows Vercel Geist design rules in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- [ ] Matches data contracts in [SCHEMA_GUIDE.md](SCHEMA_GUIDE.md)
- [ ] Updated [../agent/TASKS.md](../agent/TASKS.md) and [CHANGELOG.md](CHANGELOG.md) when applicable
- [ ] `npx tsc --noEmit` and `npm run build` pass with zero errors
- [ ] Verified visually in Pure Monochrome mode AND default mode
