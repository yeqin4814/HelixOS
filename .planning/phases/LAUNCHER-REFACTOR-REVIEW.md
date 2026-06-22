---
phase: ad-hoc-review
title: "Intent Launcher Refactor — Root-Cause Review"
reviewed: 2026-06-12T00:00:00Z
depth: deep
scope: cross-cutting (app/ route launchers + mock-data pages)
files_reviewed: 6
files_reviewed_list:
  - app/command-center/page.tsx
  - app/quality/page.tsx
  - app/protocol-engine/page.tsx
verdict: PIVOT — extract shared launcher primitive before further rollout
findings:
  critical: 1
  warning: 3
  info: 2
---

# Intent Launcher Refactor — Root-Cause Review

## Context

The "central launcher" pattern (ChatGPT-style intent textarea + `+ Module`
dropdown + agent chip + context stat pills, with the underlying workspace
demoted into a `?tool=` preview) was introduced on `/command-center` and then
rolled out to other modules. The result reads as "a mix of random mock pages
with an inconsistent central launcher." This review identifies the root cause
and recommends a pivot before the pattern spreads further.

## What is actually on disk

Three launcher implementations exist. **No shared launcher component or hook
exists** — a `components/**/*launcher*` search returns nothing, and the
`searchParams.get("tool")` / `view === "agent"` state model is hand-duplicated
in exactly three route files.

| Launcher | Lines | State model | Tool bodies | Pulse / intent-suggest / conversation |
|---|---|---|---|---|
| `app/command-center/page.tsx` | 995 | `?tool=` + `?view=agent`, `navigate({tool, agent})` | imports sibling **route** `page.tsx` files | yes |
| `app/quality/page.tsx` | 556 | identical scheme, `navigate({tool, agent})` | imports sibling **route** `page.tsx` files | yes |
| `app/protocol-engine/page.tsx` | 199 | same URL keys but `navigate({tool, view})` | imports **feature** components | no |

- `QualityLauncher` is a near-verbatim clone of `CommandCenterLauncher` — same
  state shape, same `navigate`, same `startXRun`, same streaming-hook wiring,
  even the same code comments. The file header literally states
  *"Lifted-and-shifted JSX."*
- `ProtocolLauncher` is a **divergent** clone: a different `navigate` signature
  (`{tool, view}` vs `{tool, agent}`), different layout constants
  (`max-w-3xl` vs `72vh`/`60vh`), and missing the pulse / intent-suggestion /
  conversation-persistence the other two carry.
- Only **3 of 89** route pages adopted the launcher. **14 pages** still ship
  `MOCK_*` data as their primary source — including `quality/fit-assessment`
  and `quality/monitoring`, which are *tools rendered inside* the quality
  launcher.

## Root cause

**Copy-paste-driven rollout with no shared primitive and no migration plan.**
Each launcher was lifted-and-shifted from `command-center` instead of being
extracted into a reusable shell + hook. Three consequences follow directly,
and they are exactly the symptoms reported:

1. **Drift** — clones diverge the moment one is touched. `protocol-engine`
   already has a different `navigate` contract and is missing features the
   other two share.
2. **Partial coverage** — only modules that received manual hand-attention got
   a launcher; everything else remains its original mock page. The app reads as
   "random mock pages + inconsistent launcher."
3. **Mock leakage through the launcher** — de-mocking of the underlying tool
   pages was never done, so even the "finished" quality launcher wraps mock
   content.

A secondary structural smell amplifies all of this: **route `page.tsx` files
are imported as components** (e.g. `import IssuesPage from
"@/app/command-center/issues/page"`). Route pages are top-level entrypoints,
not composables; importing them couples routing to composition and buries a
tool's real-vs-mock status inside a route file.

## Findings

### CRITICAL

- **C-01 — No shared launcher abstraction; state model triplicated.**
  The `?tool=`/`?view=agent` routing, dropdown a11y, layout constants, and
  conversation/stream plumbing are hand-duplicated across
  `command-center` (995 lines), `quality` (556), and `protocol-engine` (199).
  Any change to the launcher contract must be made — correctly — in three
  places. This is the root cause of the inconsistency.

### WARNING

- **W-01 — Divergent `navigate` contract.**
  `protocol-engine` uses `navigate({tool, view})` while `command-center` and
  `quality` use `navigate({tool, agent})`. The URL keys happen to overlap, but
  the call sites are incompatible, guaranteeing further drift.
- **W-02 — Route `page.tsx` files imported as components.**
  `command-center` and `quality` import sibling route pages as tool bodies.
  Route entrypoints are not composables; this couples routing to composition
  and obscures each tool's data provenance.
- **W-03 — Mock data leaks through "finished" launchers.**
  14 route pages still source `MOCK_*` as primary data, including tools mounted
  inside the quality launcher (`fit-assessment`, `monitoring`). The launcher
  presents a polished shell over mock content with no visible "still mock"
  signal.

### INFO

- **I-01 — Feature-parity gaps between clones.**
  `protocol-engine` lacks the pulse hook, intent-suggestion, and
  conversation-persistence present in the other two launchers.
- **I-02 — Adoption is 3/89 routes.**
  The pattern is far from universal; a pivot now is low-cost relative to
  completing the rollout by copy-paste.

## Recommended pivot

1. **Extract one `<IntentLauncher>` shell + `useLauncherRouting()` hook** that
   owns `?tool=`/`?view=agent`, dropdown a11y, layout constants, and
   conversation/stream plumbing. Place it in `packages/core/ui` or
   `components/shared/launcher/`.
2. **Drive each module from a config object** —
   `{ tools, agentPanel, pulseHook, intentHook }` passed as props. The three
   200–995-line pages collapse to ~50-line configs and can no longer drift.
3. **Stop importing route pages as components.** Move each tool's body into
   `components/features/<module>/…`; both the route and the launcher import the
   *component*, not the route entrypoint.
4. **Make mock data an explicit seam** (a data provider per tool) so de-mocking
   becomes a config swap, backed by a visible "still mock" registry instead of
   14 silently-mocked pages.

## Next steps

- Lock the `<IntentLauncher>` interface (props, routing contract) via a short
  design pass before any code moves.
- Migrate `command-center` first (reference implementation), then re-skin
  `quality` and `protocol-engine` onto it to prove the abstraction.
- Track remaining mock pages in an explicit de-mock registry.
