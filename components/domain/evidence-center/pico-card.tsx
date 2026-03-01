import { Plus } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface PicoCardProps {
    icon: LucideIcon
    title: string
    description: string
    color: 'indigo-600' | 'emerald-600' | 'amber-600' | 'violet-600'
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
            "group relative rounded-2xl border-2 border-dashed border-slate-200 bg-white p-6 cursor-pointer shadow-sm hover:shadow-md",
            styles.hoverBorder,
            styles.hoverBg
            )}
        >
            <div className={cn("absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[60px]", styles.iconBg)} />

            <div className="flex justify-between items-start mb-2 relative z-10">
                <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center border", styles.iconBg, styles.iconBorder, styles.text)}>
                    <Icon className="h-6 w-6" />
                </div>
                {standards && standards.length > 0 && (
                    <div className="flex gap-1 flex-wrap justify-end">
                        {standards.map((s, idx) => (
                            <span key={idx} className={cn("px-1.5 py-0.5 rounded border text-[8px] font-black uppercase tracking-tighter", styles.tagBg, styles.tagText, styles.tagBorder)}>
                                {s}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div className="relative z-10">
                <h3 className="text-sm font-black text-slate-900 mb-1 mt-4 tracking-wider uppercase transition-colors group-hover:text-indigo-600">
                    {title}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed font-medium">{description}</p>
            </div>

            <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 shadow-sm z-10 transition-all">
                <span className={cn("inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-white text-[10px] font-black uppercase tracking-widest border border-slate-200 shadow-sm", styles.text)}>
                    <Plus className="h-3 w-3" /> Map Element
                </span>
            </div>
        </button>
    )
}
