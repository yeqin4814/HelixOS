/**
 * AccessStatusBadge — Renders the access status indicator for marketplace cards.
 * 
 * Follows Open/Closed Principle:
 * - New statuses can be added to STATUS_CONFIG without modifying the component
 * - The component renders based on configuration, not hardcoded conditionals
 */

import { Button } from "@/components/atomic/button"
import { ArrowRight, CheckCircle2, Clock, ShieldAlert, XCircle } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface StatusConfig {
    icon: LucideIcon
    label: string
    colorClasses: string
}

/**
 * Status configuration map — extend this to add new statuses (OCP)
 */
const STATUS_CONFIG: Record<string, StatusConfig> = {
    Granted: {
        icon: CheckCircle2,
        label: "Granted",
        colorClasses: "text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800",
    },
    Requested: {
        icon: Clock,
        label: "Requested",
        colorClasses: "text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800",
    },
    Expired: {
        icon: XCircle,
        label: "Expired",
        colorClasses: "text-red-600 bg-red-50 border-red-100 dark:bg-red-900/20 dark:border-red-800",
    },
    Revoked: {
        icon: ShieldAlert,
        label: "Revoked",
        colorClasses: "text-red-600 bg-red-50 border-red-100 dark:bg-red-900/20 dark:border-red-800",
    },
}

interface AccessStatusBadgeProps {
    status?: string
    onRequestAccess?: () => void
}

export function AccessStatusBadge({ status, onRequestAccess }: AccessStatusBadgeProps) {
    const config = status ? STATUS_CONFIG[status] : undefined

    if (config) {
        const Icon = config.icon
        return (
            <div
                className={`flex items-center gap-1.5 font-medium px-2 py-1 rounded border ${config.colorClasses} ${onRequestAccess ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                data-testid="access-status-badge"
                data-status={status}
                onClick={(e) => {
                    if (onRequestAccess) {
                        e.stopPropagation()
                        e.preventDefault()
                        onRequestAccess()
                    }
                }}
            >
                <Icon className="h-3.5 w-3.5" />
                <span>{config.label}</span>
            </div>
        )
    }

    // Default: Request Access button
    return (
        <Button
            size="sm"
            className="h-7 text-xs gap-1.5 bg-primary hover:bg-primary/90 shadow-sm"
            onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onRequestAccess?.()
            }}
        >
            Request Access
            <ArrowRight className="h-3 w-3" />
        </Button>
    )
}
