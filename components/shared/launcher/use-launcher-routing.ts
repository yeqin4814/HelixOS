"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

/**
 * URL-backed view state for the shared IntentLauncher.
 *
 * Routing contract (LOCKED — see
 * .planning/phases/LAUNCHER-INTERFACE-CONTRACT.md):
 *   - `?tool=<id>`   opens that tool's workspace (unknown/absent ⇒ launcher mode)
 *   - `?view=agent`  opens the agent panel
 *   - canonical navigation is `navigate({ tool?, agent? })`
 *   - `navigate` clears both params, then sets only what is passed, and
 *     preserves unrelated query params; pushes with `{ scroll: false }`.
 */
export interface LauncherRouting<ToolId extends string> {
    /** Validated against the known tool ids; null ⇒ launcher mode. */
    activeTool: ToolId | null
    /** `searchParams.get("view") === "agent"`. */
    agentActive: boolean
    /** `activeTool === null`. */
    launcherMode: boolean
    /** `activeTool !== null`. */
    isWorkspaceActive: boolean
    navigate: (next: { tool?: ToolId | null; agent?: boolean }) => void
}

export function useLauncherRouting<ToolId extends string>(
    toolIds: readonly ToolId[],
): LauncherRouting<ToolId> {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const toolParam = searchParams.get("tool")
    const activeTool: ToolId | null = (toolIds as readonly string[]).includes(
        toolParam ?? "",
    )
        ? (toolParam as ToolId)
        : null
    const agentActive = searchParams.get("view") === "agent"

    const navigate = React.useCallback(
        (next: { tool?: ToolId | null; agent?: boolean }) => {
            const params = new URLSearchParams(searchParams.toString())
            params.delete("tool")
            params.delete("view")
            if (next.tool) params.set("tool", next.tool)
            if (next.agent) params.set("view", "agent")
            const qs = params.toString()
            router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
        },
        [router, pathname, searchParams],
    )

    return {
        activeTool,
        agentActive,
        launcherMode: activeTool === null,
        isWorkspaceActive: activeTool !== null,
        navigate,
    }
}
