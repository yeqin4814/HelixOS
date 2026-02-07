
import { LucideIcon } from "lucide-react"

export interface NavigationItem {
    name: string
    href: string
    icon: LucideIcon
    restricted: boolean
}

export function filterNavigation(items: NavigationItem[], isBusinessUser: boolean): NavigationItem[] {
    return items.filter(item => !isBusinessUser || !item.restricted)
}
