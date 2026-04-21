"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, LogOut, ChevronDown, Lock, Settings } from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { useSidebar } from "./sidebar-context";
import { cn } from "@/lib/utils";
import { NAVIGATION_ITEMS } from "./sidebar-config";
import { filterNavigation } from "./sidebar-logic";
import pkg from "../../../../package.json";
export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { isAdmin, isOperationsLead, isBusinessUser, isCDO, isScientist, isMedTechUser, logout, user } = useAuth();
    const { isCollapsed, toggleSidebar, isMobile } = useSidebar();
    const [expandedGroups, setExpandedGroups] = useState({});
    const [showOperations, setShowOperations] = useState(false);
    // Use centralized filtered navigation logic
    const navItems = useMemo(() => filterNavigation(NAVIGATION_ITEMS, isBusinessUser, isOperationsLead, showOperations, isScientist, isMedTechUser), [isBusinessUser, isOperationsLead, showOperations, isScientist, isMedTechUser]);
    // Group items by section
    const sections = useMemo(() => {
        const groups = {
            "Discover": [],
            "Workspace": [],
            "Admin": []
        };
        navItems.forEach(item => {
            const section = item.section || "Discover";
            if (!groups[section])
                groups[section] = [];
            groups[section].push(item);
        });
        return groups;
    }, [navItems]);
    const toggleGroup = (name) => {
        setExpandedGroups(prev => (Object.assign(Object.assign({}, prev), { [name]: !prev[name] })));
    };
    const SectionToggle = (sectionName) => {
        if (sectionName !== "Workspace" || !isAdmin || isCollapsed)
            return null;
        return (_jsx("div", { className: "mx-2 mt-4 px-2 pb-2", children: _jsxs("button", { onClick: () => setShowOperations(!showOperations), className: cn("w-full flex items-center justify-between p-3 rounded-xl transition-all duration-500 group", showOperations
                    ? "bg-primary shadow-lg shadow-primary/30 ring-1 ring-primary/50 text-white"
                    : "bg-muted/30 border border-transparent text-muted-foreground hover:bg-primary/5 hover:text-primary hover:border-primary/20"), children: [_jsxs("div", { className: "flex flex-col items-start", children: [_jsx("span", { className: cn("text-[10px] font-black uppercase tracking-widest leading-tight transition-opacity", showOperations ? "opacity-70" : "opacity-40"), children: "Workspace" }), _jsx("span", { className: "text-[11px] font-bold leading-tight", children: showOperations ? "Hide Ops Menu" : "Show Ops Menu" })] }), _jsx("div", { className: cn("relative inline-flex h-4 w-7 items-center rounded-full transition-all duration-300", showOperations ? "bg-white/20" : "bg-muted-foreground/30 group-hover:bg-primary/20"), children: _jsx("span", { className: cn("inline-block h-2.5 w-2.5 transform rounded-full bg-white transition-transform duration-300 shadow-sm", showOperations ? "translate-x-3.5" : "translate-x-1") }) })] }) }));
    };
    const personaAccent = useMemo(() => {
        if (isOperationsLead)
            return "bg-primary/40 shadow-[0_0_20px_var(--primary)]";
        if (isBusinessUser)
            return "bg-teal-500/40 shadow-[0_0_20px_rgba(20,184,166,0.6)]";
        if (isAdmin)
            return "bg-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.6)]";
        return "bg-primary/40";
    }, [isOperationsLead, isBusinessUser, isAdmin]);
    return (_jsxs("aside", { className: cn("fixed inset-y-0 left-0 z-50 flex flex-col border-r transition-all duration-500 ease-in-out", "bg-background/80 dark:bg-card/40 backdrop-blur-3xl overflow-hidden shadow-premiumRounded", isCollapsed ? "w-20" : "w-64", isMobile && isCollapsed && "-translate-x-full"), children: [_jsx("div", { className: cn("absolute top-0 left-0 right-0 h-[3px] opacity-60 z-50 transition-all duration-700", personaAccent) }), _jsxs("div", { className: cn("pt-10 pb-6 px-6 flex items-center gap-3 transition-all duration-300 border-b border-black/5 dark:border-white/5", isCollapsed && "px-0 justify-center pb-8 pt-10"), children: [_jsx("div", { className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/40 dark:bg-white/5 backdrop-blur-md shadow-sm border border-black/5 dark:border-white/10 p-1 overflow-hidden transition-all duration-500 hover:scale-110", children: _jsx("img", { src: "/zs-logo.svg", alt: "ZS", className: "h-full w-full object-contain" }) }), !isCollapsed && (_jsxs(motion.div, { initial: { opacity: 0, x: -10 }, animate: { opacity: 1, x: 0 }, className: "flex flex-col", children: [_jsx("span", { className: "font-heading font-black tracking-tighter text-xl leading-none text-foreground", children: "HELIX OS" }), _jsx("span", { className: "text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground mt-1.5 whitespace-nowrap", children: "Agentic Dataverse" })] }))] }), _jsx("nav", { className: "flex-1 overflow-y-auto no-scrollbar py-8 px-4 space-y-8", children: Object.entries(sections).map(([sectionName, items]) => {
                    if (items.length === 0)
                        return null;
                    return (_jsxs("div", { className: "space-y-2", children: [!isCollapsed && (_jsxs("div", { className: "flex items-center justify-between px-3 mb-3", children: [_jsx("h3", { className: "text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em]", children: sectionName }), sectionName === "Admin" && (_jsxs("span", { className: "text-[9px] text-muted-foreground/40 font-bold flex items-center gap-1 uppercase tracking-widest", children: [_jsx(Lock, { className: "w-2.5 h-2.5" }), "Restricted"] }))] })), _jsxs("div", { className: "space-y-1", children: [items.map((item) => {
                                        var _a;
                                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                                        const hasSubItems = item.items && item.items.length > 0;
                                        const isExpanded = expandedGroups[item.name];
                                        const Icon = item.icon;
                                        if (item.isRestricted && !isAdmin) {
                                            return (_jsxs("div", { className: "group relative flex items-center gap-3 px-4 py-3 rounded-2xl opacity-40 cursor-not-allowed", children: [_jsx(Icon, { className: "w-5 h-5 shrink-0" }), !isCollapsed && _jsx("span", { className: "text-sm font-bold tracking-tight", children: item.name }), !isCollapsed && _jsx(Lock, { className: "ml-auto w-3 h-3" })] }, item.name));
                                        }
                                        return (_jsxs("div", { className: "space-y-1", children: [hasSubItems ? (_jsxs("button", { onClick: () => {
                                                        if (!isCollapsed) {
                                                            toggleGroup(item.name);
                                                        }
                                                        if (item.href)
                                                            router.push(item.href);
                                                    }, className: cn("w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 outline-none group", isActive ? "bg-primary/5 text-primary" : "text-muted-foreground hover:bg-primary/5 hover:text-primary", isCollapsed && "justify-center"), children: [_jsx(Icon, { className: cn("w-5 h-5 shrink-0 transition-transform duration-300", !isActive && "group-hover:scale-110") }), !isCollapsed && (_jsxs(_Fragment, { children: [_jsx("span", { className: "text-sm font-bold tracking-tight flex-1 text-left", children: item.name }), _jsx(ChevronDown, { className: cn("w-4 h-4 transition-transform duration-300", isExpanded && "rotate-180") })] }))] })) : (_jsxs(Link, { href: item.href, className: cn("group relative flex items-center gap-3 rounded-2xl px-4 py-3 transition-all duration-300 outline-none", isActive
                                                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.01] ring-1 ring-primary/30"
                                                        : "text-muted-foreground hover:text-primary hover:bg-primary/5 dark:hover:bg-primary/10", isCollapsed && "justify-center px-2"), children: [isActive && (_jsx(motion.div, { layoutId: "active-nav-bar", className: "absolute left-0 w-1 h-5 bg-primary rounded-r-full", style: {
                                                                backgroundColor: "currentColor",
                                                                opacity: 0.8
                                                            } })), _jsx(Icon, { "aria-hidden": "true", className: cn("h-5 w-5 shrink-0 transition-transform duration-500", !isActive && "group-hover:scale-110 group-hover:rotate-3") }), !isCollapsed && _jsx("span", { className: "text-sm font-bold tracking-tight", children: item.name }), isActive && !isCollapsed && (_jsx(motion.div, { layoutId: "active-pill", className: "absolute right-3 h-1.5 w-1.5 rounded-full bg-primary-foreground/80 shadow-sm" }))] })), _jsx(AnimatePresence, { children: hasSubItems && isExpanded && !isCollapsed && (_jsx(motion.div, { initial: { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: { height: 0, opacity: 0 }, className: "overflow-hidden pl-11 pr-2 space-y-1", children: (_a = item.items) === null || _a === void 0 ? void 0 : _a.map((sub) => {
                                                            var _a;
                                                            const isSubActive = pathname === sub.href || pathname.startsWith(sub.href + "/");
                                                            const hasDeepItems = sub.items && sub.items.length > 0;
                                                            const isSubExpanded = expandedGroups[sub.name];
                                                            const SubIcon = sub.icon;
                                                            return (_jsx("div", { className: "space-y-1", children: hasDeepItems ? (_jsxs(_Fragment, { children: [_jsxs("button", { onClick: () => toggleGroup(sub.name), className: cn("w-full flex items-center justify-between py-2 text-xs font-bold transition-all group/sub", isSubActive ? "text-primary" : "text-muted-foreground hover:text-foreground"), children: [_jsxs("div", { className: "flex items-center gap-2", children: [SubIcon && _jsx(SubIcon, { className: "w-3.5 h-3.5" }), _jsx("span", { children: sub.name })] }), _jsx(ChevronDown, { className: cn("w-3 h-3 transition-transform duration-300", isSubExpanded && "rotate-180") })] }), _jsx(AnimatePresence, { children: isSubExpanded && (_jsx(motion.div, { initial: { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: { height: 0, opacity: 0 }, className: "overflow-hidden pl-4 space-y-1 border-l border-zinc-200 dark:border-zinc-800 ml-1.5", children: (_a = sub.items) === null || _a === void 0 ? void 0 : _a.map((deepSub) => (_jsx(Link, { href: deepSub.href, className: cn("block py-1.5 text-[11px] font-medium transition-colors", pathname === deepSub.href
                                                                                        ? "text-primary font-black"
                                                                                        : "text-muted-foreground/70 hover:text-foreground"), children: deepSub.name }, deepSub.name))) })) })] })) : (_jsx(Link, { href: sub.href, className: cn("block py-2 text-xs font-bold transition-colors", pathname === sub.href
                                                                        ? "text-primary border-l-2 border-primary pl-3 -ml-3"
                                                                        : "text-muted-foreground hover:text-foreground"), children: sub.name })) }, sub.name));
                                                        }) })) })] }, item.name));
                                    }), SectionToggle(sectionName)] })] }, sectionName));
                }) }), _jsxs("div", { className: cn("pb-10 bg-transparent border-t border-black/5 dark:border-white/5", isCollapsed && "flex justify-center"), children: [_jsxs("div", { className: "space-y-1", children: [_jsxs(Link, { href: "/settings", className: cn("flex items-center gap-3 px-6 py-3 text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300 rounded-xl mx-2", isCollapsed && "justify-center px-0 mx-0 rounded-none bg-transparent"), children: [_jsx(Settings, { className: "w-5 h-5 shrink-0" }), !isCollapsed && _jsx("span", { className: "font-bold text-sm", children: "Settings" })] }), _jsxs("button", { onClick: logout, className: cn("flex items-center gap-3 px-6 py-4 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/5 transition-all duration-300 rounded-xl mx-2 w-[calc(100%-1rem)]", isCollapsed && "justify-center px-0 mx-0 rounded-none bg-transparent"), children: [_jsx(LogOut, { className: "w-5 h-5 shrink-0" }), !isCollapsed && _jsx("span", { className: "font-bold text-sm", children: "Log Out" })] })] }), !isCollapsed && (_jsxs("div", { className: "px-6 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/30", children: [_jsx("span", { children: "Helix OS" }), _jsxs("span", { children: ["v", pkg.version] })] }))] }), _jsx("button", { onClick: toggleSidebar, "aria-label": isCollapsed ? "Expand sidebar" : "Collapse sidebar", className: cn("absolute -right-3 top-24 flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-300 z-[60] shadow-2xl", "bg-white dark:bg-slate-800 border-black/5 dark:border-white/10 text-slate-400 hover:text-primary hover:scale-110", isCollapsed && "-right-3"), children: isCollapsed ? _jsx(ChevronRight, { className: "h-3 w-3", "aria-hidden": "true" }) : _jsx(ChevronLeft, { className: "h-3 w-3", "aria-hidden": "true" }) })] }));
}
//# sourceMappingURL=sidebar.js.map