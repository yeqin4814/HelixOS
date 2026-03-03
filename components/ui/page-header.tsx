"use client";

import React from "react"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
    title: string
    description?: string
    icon?: any
    children?: React.ReactNode
    className?: string
}

export function PageHeader({
    title,
    description,
    icon: Icon,
    children,
    className
}: PageHeaderProps) {
    return (
        <div className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 mb-4", className)}>
            <div className="flex items-center gap-4">
                {Icon && (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/10 shrink-0">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                )}
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground text-wrap-balance">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-muted-foreground text-sm mt-1 text-wrap-balance">
                            {description}
                        </p>
                    )}
                </div>
            </div>
            {children && (
                <div className="flex items-center gap-3">
                    {children}
                </div>
            )}
        </div>
    )
}
