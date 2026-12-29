## Summary
<!-- Briefly describe what this PR accomplishes and which phase/module it targets. -->

## Branch & Commit Checklist
- [ ] Branched from `development` (or `main` for `hotfix/*`)
- [ ] Follows Conventional Commits (`feat(...)`, `fix(...)`, `chore(...)`, etc.)
- [ ] No `.env`, secrets, tokens, or build artifacts committed

## Technical & Security Verification
- [ ] `pnpm run typecheck` passes cleanly
- [ ] `pnpm run test` passes cleanly
- [ ] `pnpm run build` passes cleanly
- [ ] Permissions / RBAC guards verified for new endpoints (if applicable)
- [ ] Precision & UOM rules respected (4-decimal rates, grouped UOM totals, currency explicit)

## Screenshots / Notes
<!-- Add UI screenshots or API verification snippets if relevant. -->
