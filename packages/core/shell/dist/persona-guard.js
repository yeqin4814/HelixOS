"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useAuth } from "@/components/auth-context";
import { ShieldAlert, Home, LayoutDashboard, Activity, Zap, Microscope } from "lucide-react";
import Link from "next/link";
const PERSONA_CONFIG = {
    business_user: {
        label: "Business Analyst",
        homeHref: "/home",
        homeLabel: "Return to My Home",
        homeIcon: Home,
        secondaryHref: "/",
        secondaryLabel: "Go to Dashboard",
    },
    operations_lead: {
        label: "Operations Lead",
        homeHref: "/triage-hub",
        homeLabel: "Return to Triage Hub",
        homeIcon: Activity,
        secondaryHref: "/observability",
        secondaryLabel: "Go to Observability",
    },
    admin: {
        label: "Management Admin",
        homeHref: "/command-center",
        homeLabel: "Return to Command Center",
        homeIcon: LayoutDashboard,
        secondaryHref: "/",
        secondaryLabel: "Go to Dashboard",
    },
    cdo: {
        label: "Chief Data Officer",
        homeHref: "/cdo",
        homeLabel: "Return to CDO Theater",
        homeIcon: Zap,
        secondaryHref: "/home",
        secondaryLabel: "Go to My Home",
    },
    scientist: {
        label: "Research Scientist",
        homeHref: "/research-lab",
        homeLabel: "Return to Research Lab",
        homeIcon: Microscope,
        secondaryHref: "/home",
        secondaryLabel: "Go to My Home",
    },
    medtech_user: {
        label: "MedTech Specialist",
        homeHref: "/insights",
        homeLabel: "Return to Insights Hub",
        homeIcon: Zap,
        secondaryHref: "/home",
        secondaryLabel: "Go to My Home",
    },
    president: {
        label: "President / CEO",
        homeHref: "/president",
        homeLabel: "Return to War Room",
        homeIcon: Zap,
        secondaryHref: "/cdo",
        secondaryLabel: "Go to CDO Theater",
    },
};
/**
 * Maps the requiredRole prop to a human-readable zone name
 * so the denied screen explains which zone they tried to enter.
 */
function getRestrictedZoneName(requiredRole, blockOperationsLead) {
    if (blockOperationsLead)
        return "Business & Governance";
    switch (requiredRole) {
        case "admin": return "Management & Governance";
        case "operations_lead": return "Operations & Infrastructure";
        case "business_user": return "Business Intelligence";
        case "cdo": return "CDO Command Theater";
        case "scientist": return "Scientific Research Center";
        case "medtech_user": return "MedTech Digital Twin & Evidence Lab";
        case "president": return "Presidential Strategic War Room";
        default: return "this";
    }
}
/**
 * Declarative authorization map (OCP).
 * Maps requiredRole → set of UserRoles that are authorized.
 * To add a new role, extend this map — no control-flow changes needed.
 */
const AUTHORIZATION_MAP = {
    admin: ["admin", "cdo", "medtech_user", "president"],
    operations_lead: ["operations_lead", "admin", "cdo", "scientist", "president"],
    business_user: ["business_user", "operations_lead", "admin", "cdo", "scientist", "medtech_user", "president"],
    cdo: ["cdo", "president"],
    scientist: ["scientist", "admin", "president"],
    medtech_user: ["medtech_user", "president"],
    president: ["president"],
    any: ["admin", "business_user", "operations_lead", "cdo", "scientist", "medtech_user", "president"],
};
export function PersonaGuard({ children, requiredRole = "admin", blockOperationsLead = false }) {
    var _a;
    const { isOperationsLead, role, isLoading } = useAuth();
    if (isLoading) {
        return (_jsxs("div", { className: "flex flex-col items-center justify-center min-h-[60vh] gap-4", children: [_jsx("div", { className: "h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" }), _jsx("p", { className: "text-sm text-muted-foreground animate-pulse", children: "Verifying permissions\u2026" })] }));
    }
    const allowedRoles = (_a = AUTHORIZATION_MAP[requiredRole]) !== null && _a !== void 0 ? _a : [];
    let authorized = allowedRoles.includes(role);
    if (blockOperationsLead && isOperationsLead) {
        authorized = false;
    }
    if (!authorized) {
        const config = PERSONA_CONFIG[role] || PERSONA_CONFIG.business_user;
        const zoneName = getRestrictedZoneName(requiredRole, blockOperationsLead);
        const HomeIcon = config.homeIcon;
        return (_jsxs("div", { className: "flex flex-col items-center justify-center min-h-[70vh] p-8 text-center animate-in fade-in zoom-in-95 duration-500", children: [_jsx("div", { className: "flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-6 ring-8 ring-destructive/5", children: _jsx(ShieldAlert, { className: "h-10 w-10" }) }), _jsx("h2", { className: "text-3xl font-heading font-black tracking-tight text-foreground mb-2", children: "Persona Access Restricted" }), _jsxs("p", { className: "max-w-md text-muted-foreground mb-8 text-sm font-medium leading-relaxed", children: ["The ", _jsx("span", { className: "text-foreground font-black underline decoration-destructive/30 decoration-2 underline-offset-4", children: zoneName }), " zone is reserved for specific governance flows. As a ", _jsx("span", { className: "text-primary font-black uppercase tracking-wider text-[10px] bg-primary/10 px-2 py-0.5 rounded ml-1", children: config.label }), ", you have been routed to the security perimeter."] }), _jsxs("div", { className: "flex flex-col sm:flex-row items-center gap-4", children: [_jsxs(Link, { href: config.homeHref, className: "flex items-center gap-2 px-8 py-3 rounded-2xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all active:scale-95", children: [_jsx(HomeIcon, { className: "h-4 w-4" }), config.homeLabel] }), _jsxs(Link, { href: config.secondaryHref, className: "flex items-center gap-2 px-8 py-3 rounded-2xl border border-border bg-background text-foreground font-bold text-xs uppercase tracking-widest hover:bg-accent transition-all active:scale-95", children: [_jsx(Home, { className: "h-4 w-4" }), config.secondaryLabel] })] }), _jsxs("p", { className: "mt-12 text-xs text-muted-foreground uppercase tracking-widest font-semibold flex items-center gap-2", children: [_jsx("span", { className: "h-px w-8 bg-border" }), "Helix OS Governance Engine", _jsx("span", { className: "h-px w-8 bg-border" })] })] }));
    }
    return _jsx(_Fragment, { children: children });
}
//# sourceMappingURL=persona-guard.js.map