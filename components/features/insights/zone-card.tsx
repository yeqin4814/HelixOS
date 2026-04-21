
import { Sparkles } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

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
    const colorTheme: Record<string, { border: string, bg: string, text: string, hover: string }> = {
        blue: {
            border: "border-blue-200",
            bg: "bg-blue-50",
            text: "text-blue-600",
            hover: "hover:border-blue-400 hover:bg-blue-100/50"
        },
        purple: {
            border: "border-purple-200",
            bg: "bg-purple-50",
            text: "text-purple-600",
            hover: "hover:border-purple-400 hover:bg-purple-100/50"
        },
        orange: {
            border: "border-orange-200",
            bg: "bg-orange-50",
            text: "text-orange-600",
            hover: "hover:border-orange-400 hover:bg-orange-100/50"
        },
        emerald: {
            border: "border-emerald-200",
            bg: "bg-emerald-50",
            text: "text-emerald-600",
            hover: "hover:border-emerald-400 hover:bg-emerald-100/50"
        }
    };

    const theme = colorTheme[color] || colorTheme.blue;

    return (
        <div className={cn(
            "group relative rounded-xl border p-6 transition-all duration-300 bg-card h-full shadow-sm hover:shadow-md",
            theme.border,
            theme.hover
        )}>
            <div className={cn(
                "h-10 w-10 rounded-lg flex items-center justify-center mb-4 transition-all duration-300",
                "bg-muted",
                theme.text
            )}>
                <Icon className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-foreground mb-2 tracking-tight group-hover:text-primary transition-colors">{title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium opacity-80 group-hover:opacity-100 transition-opacity duration-300">{description}</p>

            <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                <span className={cn(
                    "inline-flex items-center gap-2 px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-sm border transition-all cursor-pointer",
                    "bg-background border-border",
                    theme.text
                )}>
                    <Sparkles className="h-3 w-3 text-primary" />
                    Initialize Logic
                </span>
            </div>
        </div>
    )
}
