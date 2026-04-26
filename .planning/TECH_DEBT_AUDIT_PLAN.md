# Tech Debt Audit Plan - Helix OS

## Phase 1: Orient (In Progress)
- [x] Read README and package manifests
- [x] Map directory structure
- [x] Identify high-churn files and "God Files"
- [x] Form initial architectural mental model

## Phase 2: Audit Dimensions
1. **Architectural Decay**
   - Check `app/omop-conversion/page.tsx` for component extraction opportunities.
   - Investigate circular dependencies in `packages/core` and `packages/domains`.
   - Identify dead code in `lib/` and `components/`.
2. **Consistency Rot**
   - Audit API call patterns (Axios vs. fetch vs. Server Actions).
   - Check styling consistency (Tailwind 4 vs. CSS vs. Framer Motion).
3. **Type & Contract Debt**
   - Search for `any` / `as any` in core logic and agents.
   - Check for untyped API boundaries in `lib/api`.
4. **Test Debt**
   - Analyze coverage in `tests/` vs high-churn files.
5. **Dependency & Config Debt**
   - Run `npm audit`.
   - Check for duplicate libraries (e.g., date-fns vs dayjs).

## Phase 3: Deliverable
- [ ] Produce `TECH_DEBT_AUDIT.md` following the required structure.
