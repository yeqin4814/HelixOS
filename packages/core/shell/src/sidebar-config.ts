import { LayoutDashboard, Store, ShieldCheck, Activity, FlaskConical, BrainCircuit, Sparkles, Inbox, Link as LinkIcon, Network, ActivitySquare, Cpu, Home, Layers, ArrowRightLeft, Handshake, Database, Box, UserCircle, FileText, Search, History, Microscope, Binary, ShieldAlert, ScrollText, Dna, BookOpen, Target, TrendingUp, Library, Notebook, Workflow } from "lucide-react"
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
    // --- Discover Section ---
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Home", 
        href: "/home", 
        icon: Home, 
        visibleTo: ["business_user"], 
        section: "Discover",
        sortOrder: {
            business_user: 0,
            medtech_user: 0
        }
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Dashboard", 
        href: "/command-center", 
        icon: LayoutDashboard, 
        visibleTo: ["admin"], 
        section: "Discover" 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Market", 
        href: "/marketplace", 
        icon: Store, 
        hiddenFrom: ["operations_lead"], 
        visibleTo: ["business_user", "medtech_user", "scientist"],
        section: "Discover",
        sortOrder: {
            scientist: 0
        },
        items: [
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Datasets", href: "/marketplace/datasets", icon: Database },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Products", href: "/marketplace/products", icon: Box },
        ]
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "AI Registry", 
        href: "/ai-model-registry", 
        icon: BrainCircuit, 
        hiddenFrom: ["operations_lead"], 
        visibleTo: ["business_user", "medtech_user", "scientist"],
        section: "Discover",
        sortOrder: {
            scientist: 2
        }
    },

    // --- Workspace Section ---
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Protocols", 
        href: "/protocol-engine", 
        icon: Workflow, 
        visibleTo: ["scientist"], 
        section: "Workspace",
        sortOrder: {
            scientist: 0
        },
        items: [
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Canvas", href: "/protocol-engine", icon: BrainCircuit },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Discovery", href: "/protocol-engine/discovery", icon: Search },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "History", href: "/protocol-engine/history", icon: History },
        ]
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Evidence", 
        href: "/evidence-center", 
        icon: FlaskConical, 
        visibleTo: ["scientist"], 
        section: "Workspace",
        sortOrder: {
            scientist: 1
        },
        items: [
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Studies", href: "/evidence-center/studies", icon: Layers },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Cohorts", href: "/evidence-center/cohorts", icon: Layers },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Variables", href: "/evidence-center/variables", icon: Layers },
        ]
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Dossier", 
        href: "/dossier", 
        icon: ScrollText, 
        visibleTo: ["scientist"], 
        section: "Workspace",
        sortOrder: {
            scientist: 1.5
        },
        items: [
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Surveillance", href: "/dossier/surveillance", icon: ActivitySquare },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Synthesis", href: "/dossier/synthesis", icon: FlaskConical },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Authoring", href: "/dossier/authoring", icon: FileText },
        ]
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Insights", 
        href: "/insights", 
        icon: Sparkles, 
        visibleTo: ["business_user"], 
        section: "Workspace",
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Policy", 
        href: "/policies", 
        icon: ShieldCheck, 
        visibleTo: ["admin"], 
        section: "Workspace" 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Quality", 
        href: "/quality", 
        icon: Activity, 
        hiddenFrom: ["business_user", "scientist"], 
        section: "Workspace" 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Partnership", 
        href: "/management/partnerships", 
        icon: Handshake, 
        visibleTo: ["admin"], 
        section: "Workspace" 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Observability", 
        href: "/observability", 
        icon: ActivitySquare, 
        visibleTo: ["operations_lead", "admin"], 
        section: "Workspace",
        sectionOverrides: {
            operations_lead: "Discover"
        },
        sortOrder: {
            operations_lead: 2
        }
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "EASL", 
        href: "/easl-center", 
        icon: Layers, 
        visibleTo: ["admin"], 
        section: "Workspace" 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Triage", 
        href: "/triage-hub", 
        icon: Inbox, 
        visibleTo: ["operations_lead"], 
        section: "Workspace",
        sectionOverrides: {
            operations_lead: "Discover"
        },
        sortOrder: {
            operations_lead: 1
        }
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Contracts", 
        href: "/contracts", 
        icon: FileText, 
        visibleTo: ["operations_lead"], 
        section: "Workspace" 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Lineage", 
        href: "/lineage", 
        icon: Network, 
        visibleTo: ["operations_lead"], 
        section: "Workspace" 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "OMOP", 
        href: "/omop-conversion", 
        icon: ArrowRightLeft, 
        visibleTo: ["operations_lead", "scientist"], 
        section: "Workspace",
        sortOrder: {
            scientist: 2
        }
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Lab", 
        href: "/research-lab", 
        icon: Microscope, 
        visibleTo: [], 
        section: "Workspace",
        sortOrder: {
            scientist: 3
        },
        items: [
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
                name: "R&D Hub", 
                href: "/research-lab/programs", 
                icon: Microscope,
                items: [
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Programs", href: "/research-lab/programs", icon: Activity },
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Molecule Lab", icon: FlaskConical, href: "/research-lab/molecule-lab" },
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Biomarker Explorer", icon: Dna, href: "/research-lab/biomarkers" },
                ]
            },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
                name: "Execution Engine", 
                href: "/research-lab/simulator", 
                icon: Cpu,
                items: [
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Cohort Simulator", href: "/research-lab/simulator", icon: Binary },
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "eCTD Workspace", href: "/research-lab/submission", icon: FileText },
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Safety Oracle", href: "/research-lab/oracle", icon: ShieldAlert },
                ]
            },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
                name: "Insight Book", 
                icon: BookOpen, 
                href: "/research-lab/insight-book" 
            },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
                name: "Market Dynamics", 
                href: "/research-lab/campaigns", 
                icon: TrendingUp,
                items: [
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Competitive Hub", icon: TrendingUp, href: "/research-lab/campaigns" },
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Sector Pulse", icon: Activity, href: "/research-lab/signals" },
                ]
            },
            {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
                name: "Strategic Intel", 
                icon: Target,
                href: "/research-lab/red-team",
                items: [
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Regulatory Red Team", icon: ShieldAlert, href: "/research-lab/red-team" },
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Burden Map", icon: Network, href: "/research-lab/burden" },
                    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { name: "Signal Watchtower", icon: ActivitySquare, href: "/research-lab/signals" },
                ]
            },
        ]
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    {
        name: "Notebook",
        href: "/research-notebook",
        icon: Library,
        visibleTo: ["scientist"],
        section: "Discover",
        sortOrder: {
            scientist: 1
        }
    },

    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    // --- MedTech Section ---
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "RWD Lab", 
        href: "/evidence-center/medtech", 
        icon: Microscope, 
        visibleTo: ["medtech_user"], 
        section: "Workspace",
        sortOrder: {
            medtech_user: 0
        }
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Evidence", 
        href: "/evidence-center/studies", // Linking to studies for now as a baseline
        icon: ScrollText, 
        visibleTo: ["medtech_user"], 
        section: "Workspace",
        sortOrder: {
            medtech_user: 1
        }
    },

    // --- Admin Section ---
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Team", 
        href: "/admin/team", 
        icon: UserCircle, 
        visibleTo: ["admin", "operations_lead"], 
        section: "Admin",
        isRestricted: true 
    },
    {
        name: "Safety",
        href: "/safety",
        icon: ShieldAlert,
        visibleTo: ["pv_admin"],
        section: "Workspace",
        sortOrder: {
            pv_admin: 0
        },
        items: [
            { name: "Signal Queue", href: "/safety", icon: ShieldAlert },
            { name: "Import", href: "/safety/import", icon: ShieldAlert },
        ]
    },
    { 
        name: "Billing & Plans", 
        href: "/admin/billing", 
        icon: LinkIcon, 
        visibleTo: ["admin"], 
        section: "Admin",
        isRestricted: true 
    },
]
