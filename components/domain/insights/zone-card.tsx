
import { Sparkles } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface ZoneCardProps {
    icon: LucideIcon
    title: string
    description: string
    color: string
}

export function ZoneCard({
    icon: Icon,
    title,
    description,
    color
}: ZoneCardProps) {
    // Mapping color names to tailwind classes to ensure they are picked up
    const colorClasses: Record<string, string> = {
        blue: "border-blue-500 hover:border-blue-500 hover:bg-blue-50/50 bg-blue-50/10 text-blue-600",
        purple: "border-purple-500 hover:border-purple-500 hover:bg-purple-50/50 bg-purple-50/10 text-purple-600",
        orange: "border-orange-500 hover:border-orange-500 hover:bg-orange-50/50 bg-orange-50/10 text-orange-600",
        emerald: "border-emerald-500 hover:border-emerald-500 hover:bg-emerald-50/50 bg-emerald-50/10 text-emerald-600"
    };

    const iconBgClasses: Record<string, string> = {
        blue: "bg-blue-500/10",
        purple: "bg-purple-500/10",
        orange: "bg-orange-500/10",
        emerald: "bg-emerald-500/10"
    };

    const textClasses: Record<string, string> = {
        blue: "text-blue-600",
        purple: "text-purple-600",
        orange: "text-orange-600",
        emerald: "text-emerald-600"
    };

    return (
        <div className={`group relative rounded-xl border-2 border-dashed border-border bg-card p-6 transition-all cursor-pointer ${colorClasses[color]}`}>
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center mb-4 ${iconBgClasses[color]}`}>
                <Icon className={`h-6 w-6 ${textClasses[color]}`} />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{description}</p>
            <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${iconBgClasses[color]} ${textClasses[color]}`}>
                    <Sparkles className="h-3 w-3" /> Explore Stencils
                </span>
            </div>
        </div>
    )
}
