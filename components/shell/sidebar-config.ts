import { LayoutDashboard, Store, ShieldCheck, Activity, FlaskConical, BrainCircuit, Sparkles, Inbox, Link as LinkIcon, Network, ActivitySquare, Cpu, Home, Layers, ArrowRightLeft } from "lucide-react"
import type { NavigationItem } from "./sidebar-logic"

/**
 * Navigation configuration for the sidebar.
 *
 * Separated from the Sidebar component (SRP):
 * - This file defines WHAT navigation items exist
 * - sidebar-logic.ts defines HOW they are filtered/sorted
 * - sidebar.tsx defines HOW they are rendered
 *
 * Uses declarative visibleTo / hiddenFrom arrays (OCP):
 * Adding a new nav item only requires modifying this file.
 */
export const NAVIGATION_ITEMS: NavigationItem[] = [
    // Business-only
    { name: "Home", href: "/home", icon: Home, visibleTo: ["business_user"], sortOrder: { business_user: 0 } },

    // Admin-only
    { name: "Command Center", href: "/command-center", icon: LayoutDashboard, visibleTo: ["admin"] },
    { name: "Policy Center", href: "/policies", icon: ShieldCheck, visibleTo: ["admin"] },
    { name: "EASL Center", href: "/easl-center", icon: Layers, visibleTo: ["admin"] },
    { name: "Partnership Hub", href: "/management/partnerships", icon: Network, visibleTo: ["admin"] },

    // Admin + Operations (restricted from business)
    { name: "Quality Hub", href: "/quality", icon: Activity, hiddenFrom: ["business_user"], sortOrder: { operations_lead: 0 } },

    // Operations-only
    { name: "Triage Hub", href: "/triage-hub", icon: Inbox, visibleTo: ["operations_lead"], sortOrder: { operations_lead: 1 } },
    { name: "Data Contracts", href: "/contracts", icon: LinkIcon, visibleTo: ["operations_lead"], sortOrder: { operations_lead: 2 } },
    { name: "OMOP Conversion", href: "/omop-conversion", icon: ArrowRightLeft, visibleTo: ["operations_lead"], sortOrder: { operations_lead: 3 } },
    { name: "Data Lineage", href: "/lineage", icon: Network, visibleTo: ["operations_lead"], sortOrder: { operations_lead: 4 } },
    { name: "Data Observability", href: "/observability", icon: ActivitySquare, visibleTo: ["operations_lead"], sortOrder: { operations_lead: 5 } },
    { name: "AI Observability", href: "/ai-observability", icon: BrainCircuit, visibleTo: ["operations_lead"], sortOrder: { operations_lead: 6 } },

    // Admin + Business (hidden from ops)
    { name: "Marketplace", href: "/marketplace", icon: Store, hiddenFrom: ["operations_lead"], sortOrder: { business_user: 1 } },
    { name: "AI Model Registry", href: "/ai-model-registry", icon: BrainCircuit, hiddenFrom: ["operations_lead"], sortOrder: { business_user: 4 } },

    // Business-only consumer tools
    { name: "Evidence Center", href: "/evidence-center", icon: FlaskConical, visibleTo: ["business_user"], sortOrder: { business_user: 2 } },
    { name: "Insights Center", href: "/insights", icon: Sparkles, visibleTo: ["business_user"], sortOrder: { business_user: 3 } },
]
