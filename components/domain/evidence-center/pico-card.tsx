import { Plus } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface PicoCardProps {
    icon: LucideIcon
    title: string
    description: string
    color: string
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
    color
}: PicoCardProps) {
    return (
        <div className={`group relative rounded-xl border-2 border-dashed border-border bg-card p-6 hover:border-${color} hover:bg-${color}/5 transition-all cursor-pointer`}>
            <div className={`h-12 w-12 rounded-xl bg-${color}/10 flex items-center justify-center mb-4`}>
                <Icon className={`h-6 w-6 text-${color}`} />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
            <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full bg-${color}/10 text-${color} text-xs font-medium`}>
                    <Plus className="h-3 w-3" /> Define
                </span>
            </div>
        </div>
    )
}
