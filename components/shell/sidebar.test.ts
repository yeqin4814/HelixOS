
import { describe, it, expect } from 'vitest'
import { LayoutDashboard, Store, ShieldCheck, Activity, BrainCircuit, FlaskConical } from "lucide-react"

// We are planning to extract this logic, so we write the test assuming the function exists
// This follows the "Write the test for the code you wish you had" TDD principle
import { filterNavigation, NavigationItem } from './sidebar-logic'

describe('Sidebar Navigation Logic', () => {
    const navigation: NavigationItem[] = [
        { name: "Command Center", href: "/command-center", icon: LayoutDashboard, restricted: true },
        { name: "Policy Center", href: "/policies", icon: ShieldCheck, restricted: true },
        { name: "Quality Center", href: "/quality", icon: Activity, restricted: true },
        { name: "AI Registry", href: "/ai-registry", icon: BrainCircuit, restricted: false, businessOrder: 3 },
        { name: "Marketplace", href: "/marketplace", icon: Store, restricted: false, businessOrder: 1 },
        { name: "Evidence Center", href: "/evidence-center", icon: FlaskConical, restricted: false, businessOnly: true, businessOrder: 2 },
    ]

    it('returns management items for Admin user (excludes businessOnly)', () => {
        const result = filterNavigation(navigation, false) // isBusinessUser = false
        expect(result).toHaveLength(5)
        expect(result.map(i => i.name)).toContain("Command Center")
        expect(result.map(i => i.name)).not.toContain("Evidence Center")
    })

    it('filters restricted items for Business User (includes businessOnly)', () => {
        const result = filterNavigation(navigation, true) // isBusinessUser = true
        expect(result).toHaveLength(3)
        expect(result.map(i => i.name)).toEqual(["Marketplace", "Evidence Center", "AI Registry"])
    })
})

