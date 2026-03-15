import { Plus, ArrowUpRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface PicoCardProps {
    icon: LucideIcon
    title: string
    description: string
    color: 'indigo-600' | 'emerald-600' | 'amber-600' | 'violet-600' | 'blue-600' | 'rose-600'
    standards?: string[]
    onClick?: () => void
    testId?: string
}

const colorMaps = {
    'indigo-600': {
        bg: 'bg-indigo-50',
        border: 'border-indigo-200',
        hoverBorder: 'hover:border-indigo-600',
        hoverBg: 'hover:bg-indigo-50/50',
        iconBg: 'bg-indigo-100/50',
        iconBorder: 'border-indigo-200',
        text: 'text-indigo-600',
        tagBg: 'bg-indigo-100',
        tagText: 'text-indigo-700',
        tagBorder: 'border-indigo-200'
    },
    'emerald-600': {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        hoverBorder: 'hover:border-emerald-600',
        hoverBg: 'hover:bg-emerald-50/50',
        iconBg: 'bg-emerald-100/50',
        iconBorder: 'border-emerald-200',
        text: 'text-emerald-600',
        tagBg: 'bg-emerald-100',
        tagText: 'text-emerald-700',
        tagBorder: 'border-emerald-200'
    },
    'amber-600': {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        hoverBorder: 'hover:border-amber-600',
        hoverBg: 'hover:bg-amber-50/50',
        iconBg: 'bg-amber-100/50',
        iconBorder: 'border-amber-200',
        text: 'text-amber-600',
        tagBg: 'bg-amber-100',
        tagText: 'text-amber-700',
        tagBorder: 'border-amber-200'
    },
    'violet-600': {
        bg: 'bg-violet-50',
        border: 'border-violet-200',
        hoverBorder: 'hover:border-violet-600',
        hoverBg: 'hover:bg-violet-50/50',
        iconBg: 'bg-violet-100/50',
        iconBorder: 'border-violet-200',
        text: 'text-violet-600',
        tagBg: 'bg-violet-100',
        tagText: 'text-violet-700',
        tagBorder: 'border-violet-200'
    },
    'blue-600': {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        hoverBorder: 'hover:border-blue-600',
        hoverBg: 'hover:bg-blue-50/50',
        iconBg: 'bg-blue-100/50',
        iconBorder: 'border-blue-200',
        text: 'text-blue-600',
        tagBg: 'bg-blue-100',
        tagText: 'text-blue-700',
        tagBorder: 'border-blue-200'
    },
    'rose-600': {
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        hoverBorder: 'hover:border-rose-600',
        hoverBg: 'hover:bg-rose-50/50',
        iconBg: 'bg-rose-100/50',
        iconBorder: 'border-rose-200',
        text: 'text-rose-600',
        tagBg: 'bg-rose-100',
        tagText: 'text-rose-700',
        tagBorder: 'border-rose-200'
    }
}

/**
 * PICO Element Card Component
 * Used in Evidence Center for Real World Evidence (RWE) canvas.
 * Represents Population, Intervention, Comparator, or Outcome elements.
 */
export function PicoCard({
    icon: Icon,
    title,
    description,
    color,
    standards,
    onClick,
    testId
}: PicoCardProps) {
    const styles = colorMaps[color];

    return (
        <button
            type="button"
            onClick={onClick}
            data-testid={testId}
            className={cn(
                "group relative rounded-2xl border border-border bg-card p-5 cursor-pointer transition-all duration-200 hover:border-primary/30 hover:shadow-md text-left",
                styles.hoverBorder
            )}
        >
            <div className="flex justify-between items-start mb-4">
                <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center border", styles.iconBg, styles.iconBorder, styles.text)}>
                    <Icon className="h-5 w-5" />
                </div>
                {standards && standards.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap justify-end">
                        {standards.map((s, idx) => (
                            <span key={idx} className={cn("px-2 py-0.5 rounded text-[10px] font-medium border", styles.tagBg, styles.tagText, styles.tagBorder)}>
                                {s}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">
                    {title}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2">
                    {description}
                </p>
            </div>

            <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between">
                <span className={cn("text-xs font-medium", styles.text)}>Map Element</span>
                <ArrowUpRight className={cn("h-4 w-4", styles.text)} />
            </div>
        </button>
    )
}
