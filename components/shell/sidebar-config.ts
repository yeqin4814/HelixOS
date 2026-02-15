import { LayoutDashboard, Store, ShieldCheck, Activity, FlaskConical, BrainCircuit, Sparkles } from "lucide-react"
import type { NavigationItem } from "./sidebar-logic"

/**
 * Navigation configuration for the sidebar.
 * 
 * Separated from the Sidebar component (SRP):
 * - This file defines WHAT navigation items exist
 * - sidebar-logic.ts defines HOW they are filtered/sorted
 * - sidebar.tsx defines HOW they are rendered
 * 
 * Adding a new nav item only requires modifying this file (OCP).
 */
export const NAVIGATION_ITEMS: NavigationItem[] = [
    { name: "Command Center", href: "/command-center", icon: LayoutDashboard, restricted: true },
    { name: "Policy Center", href: "/policies", icon: ShieldCheck, restricted: true },
    { name: "Quality Center", href: "/quality", icon: Activity, restricted: true },
    { name: "Agentic Quality", href: "/agentic-quality", icon: ShieldCheck, restricted: true },
    { name: "AI Model Registry", href: "/ai-model-registry", icon: BrainCircuit, restricted: false, businessOrder: 4 },
    { name: "Marketplace", href: "/marketplace", icon: Store, restricted: false, businessOrder: 1 },
    { name: "Evidence Center", href: "/evidence-center", icon: FlaskConical, restricted: false, businessOnly: true, businessOrder: 2 },
    { name: "Insights Center", href: "/insights", icon: Sparkles, restricted: false, businessOnly: true, businessOrder: 3 },
]
