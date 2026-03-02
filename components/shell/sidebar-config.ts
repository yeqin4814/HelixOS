import { LayoutDashboard, Store, ShieldCheck, Activity, FlaskConical, BrainCircuit, Sparkles, Inbox, Link as LinkIcon, Network, ActivitySquare, Cpu, Home, Layers } from "lucide-react"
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
    { name: "Home", href: "/home", icon: Home, restricted: false, businessOnly: true, businessOrder: 0 },
    { name: "Command Center", href: "/command-center", icon: LayoutDashboard, restricted: true, adminOnly: true },
    { name: "Policy Center", href: "/policies", icon: ShieldCheck, restricted: true, adminOnly: true },
    { name: "Quality Hub", href: "/quality", icon: Activity, restricted: true, operationsOrder: 0 },
    { name: "EASL Center", href: "/easl-center", icon: Layers, restricted: true, adminOnly: true },
    { name: "Triage Hub", href: "/triage-hub", icon: Inbox, restricted: false, operationsOnly: true, operationsOrder: 1 },
    { name: "Data Contracts", href: "/contracts", icon: LinkIcon, restricted: false, operationsOnly: true, operationsOrder: 2 },
    { name: "Data Lineage", href: "/lineage", icon: Network, restricted: false, operationsOnly: true, operationsOrder: 3 },
    { name: "Data Observability", href: "/observability", icon: ActivitySquare, restricted: false, operationsOnly: true, operationsOrder: 4 },
    { name: "AI Observability", href: "/ai-observability", icon: BrainCircuit, restricted: false, operationsOnly: true, operationsOrder: 5 },
    { name: "Marketplace", href: "/marketplace", icon: Store, restricted: false, businessOrder: 1, hideFromOps: true },
    { name: "Partnership Hub", href: "/management/partnerships", icon: Network, restricted: true, adminOnly: true },
    { name: "Evidence Center", href: "/evidence-center", icon: FlaskConical, restricted: false, businessOnly: true, businessOrder: 2 },
    { name: "Insights Center", href: "/insights", icon: Sparkles, restricted: false, businessOnly: true, businessOrder: 3 },
    { name: "AI Model Registry", href: "/ai-model-registry", icon: BrainCircuit, restricted: false, businessOrder: 4, hideFromOps: true },
]
