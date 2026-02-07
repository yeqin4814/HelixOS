
import { describe, it, expect } from 'vitest'
import { LayoutDashboard, Store, ShieldCheck, Activity, BrainCircuit } from "lucide-react"

// We are planning to extract this logic, so we write the test assuming the function exists
// This follows the "Write the test for the code you wish you had" TDD principle
import { filterNavigation, NavigationItem } from './sidebar-logic'

describe('Sidebar Navigation Logic', () => {
    const allNavItems: NavigationItem[] = [
        { name: "Command Center", href: "/command-center", icon: LayoutDashboard, restricted: true },
        { name: "Marketplace", href: "/marketplace", icon: Store, restricted: false },
        { name: "Policy Center", href: "/policies", icon: ShieldCheck, restricted: true },
        { name: "Quality Center", href: "/quality", icon: Activity, restricted: true },
        { name: "AI Registry", href: "/ai-registry", icon: BrainCircuit, restricted: false },
    ]

    it('returns all items for Admin user', () => {
        const result = filterNavigation(allNavItems, false) // isBusinessUser = false
        expect(result).toHaveLength(5)
        expect(result.map(i => i.name)).toContain("Command Center")
    })

    it('filters restricted items for Business User', () => {
        const result = filterNavigation(allNavItems, true) // isBusinessUser = true
        expect(result).toHaveLength(2)
        expect(result.map(i => i.name)).toEqual(["Marketplace", "AI Registry"])
    })
})
