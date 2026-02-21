"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { FlaskConical, BookOpen, Library, FolderKanban, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { PersonaGuard } from "@/components/shell/persona-guard"

interface NavItem {
    label: string
    href: string
    icon: typeof FlaskConical
    badge?: number
}

const navItems: NavItem[] = [
    { label: "Workbench", href: "/evidence-center", icon: FlaskConical },
    { label: "Studies", href: "/evidence-center/studies", icon: FolderKanban, badge: 3 },
    { label: "Cohort Library", href: "/evidence-center/cohorts", icon: Library },
    { label: "Variable Library", href: "/evidence-center/variables", icon: BookOpen },
]

export default function EvidenceCenterLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()

    return (
        <PersonaGuard requiredRole="any" blockOperationsLead={true}>
            <div className="flex flex-col h-full">
                {/* Sub-header with horizontal navigation */}
                <div className="border-b border-border bg-card/50">
                    <div className="flex items-center justify-between px-6 py-3">
                        {/* Title + AI Badge */}
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <FlaskConical className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <h1 className="text-lg font-bold text-foreground">Evidence Center</h1>
                                    <p className="text-xs text-muted-foreground">Scientific Workbench for RWE Studies</p>
                                </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-[10px] font-bold uppercase tracking-widest">
                                <Sparkles className="h-3 w-3" />
                                Agent-Assisted
                            </span>
                        </div>

                        {/* Horizontal Tab Navigation */}
                        <nav className="flex items-center gap-1">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href ||
                                    (item.href !== "/evidence-center" && pathname.startsWith(item.href))

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                            isActive
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                        )}
                                    >
                                        <item.icon className="h-4 w-4" />
                                        {item.label}
                                        {item.badge && (
                                            <span className={cn(
                                                "ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                                                isActive
                                                    ? "bg-white/20 text-white"
                                                    : "bg-primary/10 text-primary"
                                            )}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                )
                            })}
                        </nav>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-auto">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
