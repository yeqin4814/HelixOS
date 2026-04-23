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
    status?: 'not_started' | 'in_progress' | 'cleared'
    className?: string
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
        tagBorder: 'border-indigo-200',
        accentBg: 'bg-indigo-500'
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
        tagBorder: 'border-emerald-200',
        accentBg: 'bg-success'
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
        tagBorder: 'border-amber-200',
        accentBg: 'bg-warning'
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
        tagBorder: 'border-violet-200',
        accentBg: 'bg-violet-500'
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
        tagBorder: 'border-blue-200',
        accentBg: 'bg-blue-500'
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
        tagBorder: 'border-rose-200',
        accentBg: 'bg-rose-500'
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
    status = 'not_started',
    className,
    testId
}: PicoCardProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            data-testid={testId}
            className={cn(
                "group relative flex flex-col justify-between overflow-hidden cursor-pointer transition-all duration-500",
                "bg-card/40 dark:bg-white/[0.02] border border-border hover:bg-muted/50 dark:hover:bg-white/[0.05] hover:border-primary/30 hover:scale-[1.02] active:scale-[0.98]",
                "shadow-lg dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-xl rounded-[2.5rem]",
                className
            )}
        >
            {/* Tactical Status Glow */}
            <div className={cn(
                "absolute inset-0 opacity-0 group-hover:opacity-[0.05] dark:group-hover:opacity-10 transition-opacity duration-500 pointer-events-none",
                status === 'cleared' ? "bg-success" : "bg-primary"
            )} />

            {/* Top Section: Icon & Meta */}
            <div className="p-8 space-y-4">
                <div className="flex justify-between items-start">
                    <div className={cn(
                        "h-14 w-14 rounded-2xl flex items-center justify-center border transition-all duration-500 shadow-inner",
                        "bg-muted dark:bg-white/5 border-border group-hover:border-primary/40 group-hover:bg-primary/10",
                        color === 'indigo-600' ? "text-indigo-600" :
                        color === 'emerald-600' ? "text-success" :
                        color === 'amber-600' ? "text-warning" :
                        color === 'violet-600' ? "text-violet-600" :
                        color === 'blue-600' ? "text-blue-600" :
                        "text-destructive"
                    )}>
                        <Icon className="h-7 w-7" />
                    </div>
                    
                    <div className="flex flex-col items-end gap-1.5">
                        {status === 'cleared' ? (
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/10 border border-success/20">
                                <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                                <span className="text-[8px] font-black uppercase tracking-widest text-success">CLEARED</span>
                            </div>
                        ) : status === 'in_progress' ? (
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning/10 border border-warning/20">
                                <div className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse" />
                                <span className="text-[8px] font-black uppercase tracking-widest text-warning">DRAFTING</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted border border-border">
                                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">PENDING</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground/60 group-hover:text-primary/60 transition-colors">
                        {title}
                    </h3>
                    <p className="text-base font-black text-foreground leading-tight tracking-tight line-clamp-3">
                        {description || `Specify the ${title.toLowerCase()} parameters for this emulation.`}
                    </p>
                </div>
            </div>

            {/* Bottom Section: Standards & Action */}
            <div className="px-8 py-5 bg-muted/30 border-t border-border flex items-center justify-between">
                <div className="flex gap-2">
                    {standards?.slice(0, 2).map((s, idx) => (
                        <span key={idx} className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 border border-border px-2 py-0.5 rounded-md">
                            {s}
                        </span>
                    ))}
                    {(!standards || standards.length === 0) && (
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">ICH-E9(R1) COMPLIANT</span>
                    )}
                </div>
                <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center border border-border group-hover:bg-primary group-hover:border-primary transition-all duration-300 shadow-sm">
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 group-hover:text-primary-foreground transition-colors" />
                </div>
            </div>
        </button>
    )
}
