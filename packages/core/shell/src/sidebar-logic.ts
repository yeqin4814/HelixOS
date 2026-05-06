
import { LucideIcon } from "lucide-react"

/** Roles recognised by the navigation system */
export type NavRole = "admin" | "business_user" | "operations_lead" | "scientist" | "medtech_user" | "pv_admin"

/**
 * BaseNavItem — core fields every nav link needs (ISP).
 */
export interface BaseNavItem {
    name: string
    href: string
    icon: LucideIcon
}

/**
 * NavigationItem — extends BaseNavItem with declarative
 * role-visibility arrays (OCP-friendly, replaces boolean flags).
 *
 * • visibleTo — if set, ONLY these roles see the item.
 * • hiddenFrom — if set, these roles are denied (everyone else sees it).
 *
 * When BOTH are set, visibleTo takes priority.
 * When NEITHER is set, the item is visible to all.
 *
 * sortOrder — optional per-role ordering overrides.
 */
export interface NavigationItem extends BaseNavItem {
    visibleTo?: NavRole[]
    hiddenFrom?: NavRole[]
    sortOrder?: Partial<Record<NavRole, number>>
    section?: "Discover" | "Workspace" | "Admin"
    sectionOverrides?: Partial<Record<NavRole, "Discover" | "Workspace" | "Admin">>
    isRestricted?: boolean
    items?: NavigationItem[]
}

// ---- Compatibility helpers (drop after full migration) ----

function resolveRole(isBusinessUser: boolean, isOperationsLead: boolean, isScientist: boolean = false, isMedTechUser: boolean = false, isPVScientist: boolean = false): NavRole {
    if (isPVScientist) return "pv_admin"
    if (isMedTechUser) return "medtech_user"
    if (isScientist) return "scientist"
    if (isBusinessUser) return "business_user"
    if (isOperationsLead) return "operations_lead"
    return "admin"
}

function isVisibleFor(item: NavigationItem, role: NavRole, showOperationsForAdmin: boolean): boolean {
    // Explicit allowlist takes priority
    if (item.visibleTo) {
        if (item.visibleTo.includes(role)) return true
        // Admin can optionally see operations items
        if (role === "admin" && showOperationsForAdmin && item.visibleTo.includes("operations_lead")) return true
        return false
    }

    // Explicit denylist
    if (item.hiddenFrom && item.hiddenFrom.length > 0) {
        if (item.hiddenFrom.includes(role)) return false
    }

    return true
}

/**
 * filterNavigation — pure function that returns only the items
 * visible for the resolved role, sorted by that role's sortOrder.
 */
export function filterNavigation(
    items: NavigationItem[],
    isBusinessUser: boolean,
    isOperationsLead: boolean = false,
    showOperationsForAdmin: boolean = false,
    isScientist: boolean = false,
    isMedTechUser: boolean = false,
    isPVScientist: boolean = false,
): NavigationItem[] {
    const role = resolveRole(isBusinessUser, isOperationsLead, isScientist, isMedTechUser, isPVScientist)

    const filtered = items.filter(item => isVisibleFor(item, role, showOperationsForAdmin))

    // Sort by role-specific order (defaults to 99 = end)
    const sorted = filtered.sort((a, b) => {
        const orderA = a.sortOrder?.[role] ?? 99
        const orderB = b.sortOrder?.[role] ?? 99
        return orderA - orderB
    })

    // Resolve section based on role overrides
    return sorted.map(item => ({
        ...item,
        section: item.sectionOverrides?.[role] || item.section
    }))
}
