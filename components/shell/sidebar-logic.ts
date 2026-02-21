
import { LucideIcon } from "lucide-react"

export interface NavigationItem {
    name: string
    href: string
    icon: LucideIcon
    restricted: boolean      // If true, hidden from business users
    adminOnly?: boolean      // If true, strictly Governance/Admin only
    businessOnly?: boolean   // If true, hidden from management/ops
    businessOrder?: number   // Sort order for business users
    operationsOnly?: boolean // If true, only visible to operations lead
    operationsOrder?: number // Sort order for ops users
    hideFromOps?: boolean    // If true, hidden from operations lead
}

export function filterNavigation(items: NavigationItem[], isBusinessUser: boolean, isOperationsLead: boolean = false, showOperationsForAdmin: boolean = false): NavigationItem[] {
    const isAdmin = !isBusinessUser && !isOperationsLead

    const filtered = items.filter(item => {
        // Business users: strictly confined to business areas. Hide restricted, operationsOnly, or management-specific items.
        if (isBusinessUser && (item.restricted || item.operationsOnly || item.adminOnly)) return false

        // Operations Leads: Provide access to their specific tools + general platform modules like Marketplace.
        if (isOperationsLead) {
            if (item.businessOnly || item.adminOnly || item.hideFromOps) return false
            // Note: We allow them to see restricted items if they are operationsOnly OR if we want them to see high-level governance.
            return true
        }

        // Management (Admins): Access to everything except strictly business-only consumer tools.
        if (isAdmin) {
            if (item.businessOnly) return false
            if (item.operationsOnly && !showOperationsForAdmin) return false
            return true
        }

        return true
    })

    // Sort by role-specific order if applicable
    if (isBusinessUser) {
        return filtered.sort((a, b) => (a.businessOrder ?? 99) - (b.businessOrder ?? 99))
    }
    if (isOperationsLead) {
        return filtered.sort((a, b) => (a.operationsOrder ?? 99) - (b.operationsOrder ?? 99))
    }

    return filtered
}
