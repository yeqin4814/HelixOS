import { describe, it, expect } from 'vitest';
import { LayoutDashboard, Store, ShieldCheck, Activity, BrainCircuit, FlaskConical } from "lucide-react";
import { filterNavigation } from './sidebar-logic';
describe('Sidebar Navigation Logic', () => {
    const navigation = [
        { name: "Command Center", href: "/command-center", icon: LayoutDashboard, hiddenFrom: ["business_user", "operations_lead"] },
        { name: "Policy Center", href: "/policies", icon: ShieldCheck, hiddenFrom: ["business_user", "operations_lead"] },
        { name: "Quality Center", href: "/quality", icon: Activity, hiddenFrom: ["business_user"] },
        { name: "AI Registry", href: "/ai-registry", icon: BrainCircuit, sortOrder: { business_user: 3 } },
        { name: "Marketplace", href: "/marketplace", icon: Store, sortOrder: { business_user: 1 } },
        { name: "Evidence Center", href: "/evidence-center", icon: FlaskConical, visibleTo: ["business_user"], sortOrder: { business_user: 2 } },
    ];
    it('returns management items for Admin user (excludes businessOnly)', () => {
        const result = filterNavigation(navigation, false); // isBusinessUser = false
        expect(result).toHaveLength(5);
        expect(result.map(i => i.name)).toContain("Command Center");
        expect(result.map(i => i.name)).not.toContain("Evidence Center");
    });
    it('filters restricted items for Business User (includes businessOnly)', () => {
        const result = filterNavigation(navigation, true); // isBusinessUser = true
        expect(result).toHaveLength(3);
        expect(result.map(i => i.name)).toEqual(["Marketplace", "Evidence Center", "AI Registry"]);
    });
});
//# sourceMappingURL=sidebar.test.js.map