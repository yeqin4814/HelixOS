---
artifact: interface-contract
title: "<IntentLauncher> — Locked Interface Contract"
status: LOCKED
locked: 2026-06-12
supersedes: ad-hoc per-module launchers (command-center, quality, protocol-engine)
related: ./LAUNCHER-REFACTOR-REVIEW.md
target_location: packages/core/ui/src/launcher/
---

# `<IntentLauncher>` — Locked Interface Contract

This contract freezes the props, routing contract, and module-config shape for
the shared launcher **before any code moves**. It resolves finding C-01 of
[LAUNCHER-REFACTOR-REVIEW.md](./LAUNCHER-REFACTOR-REVIEW.md) by replacing three
hand-duplicated launchers (995 + 556 + 199 lines) with one presentational shell
+ one routing hook, driven per-module by a config object.

## Boundary decision (the one that matters)

The current duplication exists because **conversation + streaming state lives
inside each launcher**. That state is module-specific (different turn types,
stream hooks, result mappers) and is the single biggest copy-paste surface.

**Decision:** `<IntentLauncher>` is a **pure presentational shell**. It owns
intent text, URL routing, the `+ Module` dropdown, action chips, and stat
pills. It does **not** own conversation or streaming state. The agent surface is
injected as a slot (`renderAgentPanel`), and each module keeps its own
conversation/stream logic inside its own `<XAgentPanel>` (optionally backed by a
shared `useAgentConversation` hook — out of scope for this contract).

This makes the shell genuinely reusable and removes the part that drifts.

## Routing contract (LOCKED)

URL is the single source of truth for launcher view state. Two params only:

| Param | Values | Meaning |
|---|---|---|
| `?tool=<id>` | any `tools[].id` | Open that tool's workspace. Unknown/absent ⇒ launcher mode. |
| `?view=agent` | `agent` | Open the agent panel. |

- Canonical navigation signature is **`navigate({ tool?, agent? })`** — the
  `command-center` / `quality` form. The `protocol-engine` `{ tool, view }`
  variant (W-01) is **retired**.
- `navigate` deletes both `tool` and `view`, then sets only what is passed, and
  preserves unrelated query params. `router.push(..., { scroll: false })`.
- `launcherMode === (activeTool === null)`. `agent` and `tool` are mutually
  exclusive in rendering precedence: `agent` wins when `?view=agent` is present.
- Empty `navigate({})` returns to launcher mode (clears both params).

Provided by the hook:

```ts
// packages/core/ui/src/launcher/use-launcher-routing.ts
export interface LauncherRouting<ToolId extends string> {
  activeTool: ToolId | null;       // validated against the known tool ids
  agentActive: boolean;            // searchParams.get("view") === "agent"
  launcherMode: boolean;           // activeTool === null
  isWorkspaceActive: boolean;      // activeTool !== null
  navigate: (next: { tool?: ToolId | null; agent?: boolean }) => void;
}

export function useLauncherRouting<ToolId extends string>(
  toolIds: readonly ToolId[],
): LauncherRouting<ToolId>;
```

## Component interface (LOCKED)

```ts
// packages/core/ui/src/launcher/intent-launcher.tsx
import type { ComponentType, ReactNode } from "react";

export interface LauncherTool<ToolId extends string = string> {
  id: ToolId;
  title: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
}

export interface LauncherStatPill {
  /** Stable key for the pill. */
  id: string;
  label: string;            // e.g. "Signals", "Trust Index"
  value: string;            // pre-formatted (padding/%/“—”) by the caller
  /** Tailwind text-color class for the value, e.g. "text-amber-500". */
  valueClassName?: string;
  title?: string;           // hover tooltip (freshness, source note)
}

export interface LauncherActionChip {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  onClick?: () => void;     // omit ⇒ rendered disabled ("coming soon")
  disabled?: boolean;
  active?: boolean;         // pressed/active styling (e.g. agent chip)
  title?: string;
  ariaLabel?: string;
}

export interface IntentLauncherProps<ToolId extends string = string> {
  // ---- identity / copy ----
  /** aria-label for the launcher section, e.g. "Command Center launcher". */
  ariaLabel: string;
  heading: string;          // shown only in launcher mode
  placeholder: string;      // textarea placeholder
  /** Stable id for the textarea + its sr-only label. */
  intentInputId: string;

  // ---- module dropdown ----
  tools: ReadonlyArray<LauncherTool<ToolId>>;
  /** Render the active tool's body. Receives the resolved tool. */
  renderToolBody: (tool: LauncherTool<ToolId>) => ReactNode;

  // ---- routing (from useLauncherRouting) ----
  routing: LauncherRouting<ToolId>;

  // ---- intent submission ----
  intentValue: string;
  onIntentChange: (value: string) => void;
  /** Enter (no shift) and the send button call this with the current draft. */
  onSubmitIntent: (draft: string) => void;
  /** Spinner + disabled send while a turn is in flight. */
  isBusy?: boolean;

  // ---- chips & suggestions ----
  /** Left-to-right chips. The agent chip is just an action chip with active. */
  actionChips: ReadonlyArray<LauncherActionChip>;
  /** Optional intent-derived "Try X" suggestion chip (emerald styling). */
  suggestedTool?: LauncherTool<ToolId> | null;
  suggestionRationale?: string;

  // ---- agent surface (slot; module owns conversation/stream) ----
  /** Rendered below the input when routing.agentActive is true. */
  renderAgentPanel?: () => ReactNode;

  // ---- context pills ----
  /** Shown only in launcher mode (and hidden when agent is active). */
  statPills?: ReadonlyArray<LauncherStatPill>;

  // ---- quick-start cards (launcher-mode only) ----
  /**
   * Optional quick-start cards (e.g. Resume / Priorities / Suggested) rendered
   * in launcher mode, hidden while the agent panel is open. Added 2026-06-12.
   * Each item carries its own `onClick`; the shell stays presentational and
   * does not interpret card semantics.
   */
  quickCards?: ReadonlyArray<LauncherQuickCard>;

  // ---- launcher-mode accessory (launcher-mode only) ----
  /**
   * Optional element rendered between the input card and the quick-start cards
   * in launcher mode (hidden when the agent panel is open). Added 2026-06-12 for
   * hero controls like a focus selector. The shell does not interpret it.
   */
  launcherAccessory?: ReactNode;

  // ---- optional outer wrapper (persona guard, V2 shell, etc.) ----
  /** Wraps the entire launcher; defaults to identity. */
  renderShell?: (children: ReactNode) => ReactNode;
}

export function IntentLauncher<ToolId extends string>(
  props: IntentLauncherProps<ToolId>,
): JSX.Element;
```

### What the shell owns (and the modules stop duplicating)

- Layout constants: `max-w-6xl`, `min-h-[72vh]/[60vh]` launcher vs
  `min-h-0 pt-6` workspace, the 500ms reveal transition on the tools panel.
- The `+ Module` dropdown: trigger button, outside-click + `Escape` close
  (refocus trigger), `role="menu"` items with icon/title/subtitle, active state.
- The ChatGPT-style input card, send button (spinner via `isBusy`), and the
  Enter-to-send / Shift+Enter-newline behavior.
- Action-chip row layout and the emerald "Try {suggestedTool.title}" chip.
- Stat-pill row (launcher-mode-only) with `·` separators.
- Quick-start card grid (launcher-mode-only, hidden when agent is active):
  `LauncherQuickCard { id, title, subtitle?, icon, accent?, items, emptyLabel? }`
  with `LauncherQuickCardItem { id, label, meta?, onClick }`. Items' onClick is
  module-owned; the shell renders the grid + empty states only.
- Launcher accessory slot (launcher-mode-only, hidden when agent active):
  `launcherAccessory?: ReactNode`, rendered centered between the input card and
  the quick-start cards. Module-owned content (e.g. a focus selector chip).
- The progressive tool panel that mounts `renderToolBody(selectedTool)`.

### What each module supplies via config

| Concern | command-center | quality | protocol-engine |
|---|---|---|---|
| `heading` | "Where should we begin today?" | "What should we measure today?" | "What protocol should we work on?" |
| agent chip label | Governance Agent | Quality Agent | Protocol Agent |
| `renderAgentPanel` | `<GovernancePanel>` | `<QualityAgentPanel>` | `<ProtocolAgentPanel>` |
| `statPills` | Signals / Policy Drifts / SLA / Audit | Trust / Open Issues / Monitored / Audit | none |
| pulse hook | `useCommandCenterPulse` | `useQualityPulse` | n/a |
| intent hook | `useIntentSuggestion` | `useQualityIntent` | n/a |
| `renderShell` | `PersonaGuard` (+ optional V2 shell) | identity | identity |
| `renderToolBody` | feature component | feature component | feature component |

## Hard constraints (enforced as part of the lock)

1. **No route `page.tsx` imported as a component** (W-02). `renderToolBody` must
   resolve to a component under `components/features/<module>/…`, never
   `@/app/<module>/<tool>/page`.
2. **The shell holds no conversation/stream/`pendingTurn` state.** If it appears
   in `IntentLauncher`, the boundary has been violated.
3. **Single routing contract.** All call sites use `navigate({ tool, agent })`.
   No module re-introduces a `view` key in the `navigate` signature.
4. **Caller pre-formats pill values.** The shell does no number formatting
   (padding, `%`, `—`); it renders `value` + `valueClassName` verbatim.
5. **Suggestion gating stays in the module** (confidence ≥ 0.6, agent-intent ⇒
   no chip). The shell only renders the `suggestedTool` it is handed.

## Out of scope for this contract

- `useAgentConversation` (shared stream/turn hook) — a follow-up extraction;
  modules may keep bespoke conversation logic in their panels for now.
- De-mocking tool bodies (W-03) — tracked separately in the review's mock
  registry recommendation.

## Migration order (reference, not part of the lock)

1. Land `useLauncherRouting` + `IntentLauncher` in
   `packages/core/ui/src/launcher/` with unit tests for the routing contract.
2. Migrate `command-center` onto it (reference implementation; keep
   `PersonaGuard` + V2 shell via `renderShell`).
3. Re-skin `quality`, then `protocol-engine` (adopting the canonical
   `navigate` signature and gaining pills/suggestions only if desired).
4. Delete the dead per-launcher JSX once all three render via the shell.
