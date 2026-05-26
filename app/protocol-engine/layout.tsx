"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { FileText, Cpu, Search, History, Sparkles, BrainCircuit } from "lucide-react"
import { cn } from "@/lib/utils"
import { PersonaGuard } from "@/components/layout/persona-guard"

interface NavItem {
    label: string
    href: string
    icon: typeof FileText
    badge?: string
}

const navItems: NavItem[] = [
    { label: "Overview", href: "/protocol-engine", icon: Sparkles },
    { label: "Authoring Canvas", href: "/protocol-engine/canvas", icon: BrainCircuit },
    { label: "Research Discovery", href: "/protocol-engine/discovery", icon: Search },
    { label: "Version History", href: "/protocol-engine/history", icon: History },
]

export default function ProtocolEngineLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()

    return (
        <PersonaGuard requiredRole="any">
            <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/20">
                <div className="border-b border-border bg-white dark:bg-slate-900 px-6 pt-4 shadow-sm">
                    <div className="flex items-center justify-between gap-4 pb-3">
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            <BrainCircuit className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                            <span>Authoring Canvas</span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold uppercase tracking-wider border border-indigo-500/20">
                            <Sparkles className="h-3 w-3" />
                            Autonomous Reasoning
                        </span>
                    </div>

                    <nav className="flex items-center gap-1 pb-3">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href ||
                                (item.href !== "/protocol-engine" && pathname.startsWith(item.href))

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                                        isActive
                                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                                            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    )}
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.label}
                                    {item.badge && (
                                        <span className={cn(
                                            "ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                                            isActive
                                                ? "bg-white/20 text-white"
                                                : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                                        )}>
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                <div className="flex-1 overflow-auto p-0">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
