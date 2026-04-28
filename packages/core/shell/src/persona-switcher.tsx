"use client"

import { useState, useCallback } from "react"
import { User, Check, Shield, Briefcase, LogOut, ChevronDown, Loader2, Zap, Microscope, FlaskConical } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@helix/auth"
import { PasswordChallengeModal } from "@/components/auth/password-challenge-modal"

export function PersonaSwitcher({ className }: { className?: string }) {
    const { isAdmin, isOperationsLead, isCDO, isScientist, isMedTechUser, setRole, user, logout, isLoading } = useAuth()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [targetRole, setTargetRole] = useState<"admin" | "business_user" | "operations_lead" | "cdo" | "scientist" | "medtech_user" | null>(null)
    const [isChallengeOpen, setIsChallengeOpen] = useState(false)

    const executeRoleSwitch = useCallback(async (role: "admin" | "business_user" | "operations_lead" | "cdo" | "scientist" | "medtech_user") => {
        await setRole(role)
        const pathMap = {
            admin: "/command-center",
            operations_lead: "/triage-hub",
            cdo: "/cdo",
            business_user: "/home",
            scientist: "/research-lab",
            medtech_user: "/insights"
        }
        window.location.href = pathMap[role]
    }, [setRole])

    const toggleRole = useCallback((newRole: "admin" | "business_user" | "operations_lead" | "cdo" | "scientist" | "medtech_user") => {
        setIsMenuOpen(false)
        const currentRole = isAdmin ? "admin" : isOperationsLead ? "operations_lead" : isCDO ? "cdo" : isScientist ? "scientist" : isMedTechUser ? "medtech_user" : "business_user"
        if (currentRole === newRole) return

        const sensitiveRoles = ["admin", "operations_lead", "cdo", "scientist", "medtech_user"]
        const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
        
        if (sensitiveRoles.includes(newRole) && !isDemoMode) {
            setTargetRole(newRole)
            setIsChallengeOpen(true)
        } else {
            executeRoleSwitch(newRole)
        }
    }, [isAdmin, isOperationsLead, isCDO, isScientist, isMedTechUser, executeRoleSwitch])

    return (
        <div className={cn("relative", className)}>
            <button
                data-testid="role-switcher-trigger"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                disabled={isLoading}
                className="group flex items-center gap-2 md:gap-3 pl-3 pr-2 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary outline-none animate-in fade-in duration-500 shadow-sm disabled:opacity-50"
                aria-expanded={isMenuOpen}
                aria-haspopup="true"
            >
                <div className="hidden sm:flex flex-col items-end leading-none">
                    <span className="text-xs font-bold text-slate-900 dark:text-foreground">
                        {isLoading ? "…" : (isAdmin ? "Management" : isOperationsLead ? "Operations" : isCDO ? "CDO" : isScientist ? "Scientist" : isMedTechUser ? "MedTech" : "Business")}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-muted-foreground opacity-70">
                        {user?.email?.split('@')[0] || "Guest"}
                    </span>
                </div>
                <div className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg ring-2 ring-background transition-all shadow-sm",
                    isAdmin ? "bg-primary text-primary-foreground" : isOperationsLead ? "bg-warning text-white" : isCDO ? "bg-teal-500 text-white" : isScientist ? "bg-indigo-600 text-white" : isMedTechUser ? "bg-violet-600 text-white" : "bg-success text-white"
                )}>
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <User className="h-4 w-4" />}
                </div>
                <ChevronDown className="h-3 w-3 text-slate-400 transition-transform group-aria-expanded:rotate-180" />
            </button>

            {/* Custom Dropdown */}
            {isMenuOpen && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/5 overscroll-behavior-contain" onClick={() => setIsMenuOpen(false)} />
                    <div role="menu" aria-label="Switch persona" className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-1.5 shadow-2xl z-[9999] animate-in fade-in zoom-in-95 duration-200 overscroll-behavior-contain">
                        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground/60">
                            Switch Persona
                        </div>

                        <button
                            role="menuitem"
                            data-testid="role-option-admin"
                            onClick={() => toggleRole("admin")}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-foreground"
                        >
                            <Shield className="h-4 w-4 text-primary" />
                            <span className="flex-1 text-left font-medium">Management Team</span>
                            {isAdmin && <Check className="h-4 w-4 text-primary" />}
                        </button>

                        <button
                            role="menuitem"
                            data-testid="role-option-operations"
                            onClick={() => toggleRole("operations_lead")}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-foreground"
                        >
                            <Briefcase className="h-4 w-4 text-warning" />
                            <span className="flex-1 text-left font-medium">Operations Lead</span>
                            {isOperationsLead && <Check className="h-4 w-4 text-warning" />}
                        </button>

                        <button
                            role="menuitem"
                            data-testid="role-option-business"
                            onClick={() => toggleRole("business_user")}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-foreground"
                        >
                            <Briefcase className="h-4 w-4 text-success" />
                            <span className="flex-1 text-left font-medium">Business User</span>
                            {!isAdmin && !isOperationsLead && !isCDO && <Check className="h-4 w-4 text-success" />}
                        </button>

                        <button
                            role="menuitem"
                            data-testid="role-option-cdo"
                            onClick={() => toggleRole("cdo")}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-foreground"
                        >
                            <Zap className="h-4 w-4 text-teal-500" />
                            <span className="flex-1 text-left font-medium">Chief Data Officer</span>
                            {isCDO && <Check className="h-4 w-4 text-teal-500" />}
                        </button>

                        <button
                            role="menuitem"
                            data-testid="role-option-scientist"
                            onClick={() => toggleRole("scientist")}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-foreground"
                        >
                            <Microscope className="h-4 w-4 text-indigo-500" />
                            <span className="flex-1 text-left font-medium">Research Scientist</span>
                            {isScientist && <Check className="h-4 w-4 text-indigo-500" />}
                        </button>

                        <button
                            role="menuitem"
                            data-testid="role-option-medtech"
                            onClick={() => toggleRole("medtech_user")}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-foreground"
                        >
                            <FlaskConical className="h-4 w-4 text-violet-500" />
                            <span className="flex-1 text-left font-medium">MedTech User</span>
                            {isMedTechUser && <Check className="h-4 w-4 text-violet-500" />}
                        </button>

                        <div className="h-px bg-slate-200 dark:bg-white/10 my-1.5 mx-1" />
                        <button
                            onClick={() => {
                                logout()
                                setIsMenuOpen(false)
                            }}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10 outline-none focus-visible:bg-destructive/10"
                        >
                            <LogOut className="h-4 w-4" />
                            <span className="font-medium">Sign Out</span>
                        </button>
                    </div>
                </>
            )}

            {targetRole && (
                <PasswordChallengeModal
                    isOpen={isChallengeOpen}
                    onClose={() => {
                        setIsChallengeOpen(false)
                        setTargetRole(null)
                    }}
                    onSuccess={() => {
                        if (targetRole) {
                            executeRoleSwitch(targetRole)
                        }
                    }}
                    targetRole={targetRole}
                />
            )}
        </div>
    )
}
