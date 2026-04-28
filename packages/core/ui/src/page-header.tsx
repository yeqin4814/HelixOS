"use client";

import React from "react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
    title: string
    secondaryTitle?: string
    description?: string
    badge?: string
    badgeVariant?: 'default' | 'indigo' | 'emerald' | 'violet' | 'amber'
    icon?: React.ComponentType<{ className?: string }>
    children?: React.ReactNode
    className?: string
    size?: 'default' | 'compact'
    tabs?: {
        name: string
        href: string
        isActive: boolean
    }[]
}

export function PageHeader({
    title,
    secondaryTitle,
    description,
    badge,
    badgeVariant = 'default',
    icon: Icon,
    children,
    className,
    size = 'default',
    tabs
}: PageHeaderProps) {
    const badgeColors = {
        default: "bg-muted text-muted-foreground border-border font-black",
        indigo: "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800 font-black",
        emerald: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800 font-black",
        violet: "bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800 font-black",
        amber: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800 font-black",
    }

    return (
        <div className={cn("flex flex-col gap-6 pb-6 relative", className)}>
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex items-start gap-5">
                    {Icon && (
                        <div className={cn(
                            "flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border border-black/10 shadow-[0_10px_25px_-5px_rgba(var(--primary-rgb),0.5)] shrink-0 mt-1 transition-all hover:scale-110 hover:shadow-[0_15px_35px_-5px_rgba(var(--primary-rgb),0.6)] duration-500 group-hover:rotate-3",
                            size === 'compact' ? "h-11 w-11" : "h-14 w-14"
                        )}>
                            <Icon className={cn(size === 'compact' ? "h-5 w-5" : "h-7 w-7")} aria-hidden="true" />
                        </div>
                    )}
                    <div className="space-y-3">
                        {badge && (
                            <div className={cn("inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border w-fit", badgeColors[badgeVariant])}>
                                {badge}
                            </div>
                        )}
                        <h1 className={cn(
                            "font-bold tracking-tight text-foreground leading-[1.1]",
                            size === 'compact' ? "text-xl md:text-2xl" : "text-2xl md:text-3xl"
                        )}>
                            {title}
                            {secondaryTitle && (
                                <span className="text-muted-foreground font-black ml-1.5 opacity-90">
                                    {secondaryTitle}
                                </span>
                            )}
                        </h1>
                        {description && (
                            <p className={cn(
                                "text-muted-foreground leading-relaxed border-l-2 border-primary pl-4 py-1 font-bold",
                                size === 'compact' ? "text-xs max-w-xl" : "text-sm max-w-2xl"
                            )}>
                                {description}
                            </p>
                        )}
                    </div>
                </div>
                {children && (
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-2 md:pt-0">
                        {children}
                    </div>
                )}
            </div>

            {tabs && tabs.length > 0 && (
                <div className="flex items-center gap-1 border-b border-black/5 dark:border-white/5 pb-px">
                    {tabs.map((tab) => (
                        <a
                            key={tab.href}
                            href={tab.href}
                            className={cn(
                                "px-4 py-3 text-[10px] font-mono font-black uppercase tracking-[0.2em] transition-all relative",
                                tab.isActive 
                                    ? "text-primary" 
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {tab.name}
                            {tab.isActive && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                            )}
                        </a>
                    ))}
                </div>
            )}
            
            {/* Subtle accent line */}
            {!tabs && <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-50" />}
        </div>
    )
}
