
import { LucideIcon } from "lucide-react"

export interface NavigationItem {
    name: string
    href: string
    icon: LucideIcon
    restricted: boolean      // If true, hidden from business users (management only)
    businessOnly?: boolean   // If true, hidden from management users (business only)
    businessOrder?: number   // Optional sort order for business users (lower = first)
}

export function filterNavigation(items: NavigationItem[], isBusinessUser: boolean): NavigationItem[] {
    const filtered = items.filter(item => {
        // Business users: hide restricted items
        if (isBusinessUser && item.restricted) return false
        // Management users: hide businessOnly items
        if (!isBusinessUser && item.businessOnly) return false
        return true
    })

    // Sort by businessOrder for business users, otherwise keep original order
    if (isBusinessUser) {
        return filtered.sort((a, b) => (a.businessOrder ?? 99) - (b.businessOrder ?? 99))
    }

    return filtered
}
