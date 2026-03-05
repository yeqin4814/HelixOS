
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
    // Mapping color names to tailwind classes with better dark mode support and higher precision
    const colorTheme: Record<string, { border: string, bg: string, text: string, hover: string }> = {
        blue: {
            border: "border-blue-500/30",
            bg: "bg-blue-500/5",
            text: "text-blue-500",
            hover: "hover:border-blue-500/60 hover:bg-blue-500/10"
        },
        purple: {
            border: "border-purple-500/30",
            bg: "bg-purple-500/5",
            text: "text-purple-500",
            hover: "hover:border-purple-500/60 hover:bg-purple-500/10"
        },
        orange: {
            border: "border-orange-500/30",
            bg: "bg-orange-500/5",
            text: "text-orange-500",
            hover: "hover:border-orange-500/60 hover:bg-orange-500/10"
        },
        emerald: {
            border: "border-emerald-500/30",
            bg: "bg-emerald-500/5",
            text: "text-emerald-500",
            hover: "hover:border-emerald-500/60 hover:bg-emerald-500/10"
        }
    };

    const theme = colorTheme[color] || colorTheme.blue;

    return (
        <div className={cn(
            "group relative rounded-2xl border-2 border-dashed p-8 transition-all duration-300 bg-card/50 backdrop-blur-sm h-full",
            theme.border,
            theme.bg,
            theme.hover
        )}>
            <div className={cn(
                "h-14 w-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner transition-transform group-hover:scale-110 duration-500",
                theme.bg.replace('/5', '/15'),
                theme.text
            )}>
                <Icon className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-black text-foreground mb-3 tracking-tight uppercase group-hover:text-primary transition-colors">{title}</h3>
            <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed font-bold italic opacity-80 group-hover:opacity-10 transition-opacity duration-300">{description}</p>

            <div className="absolute inset-x-0 bottom-6 flex justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto">
                <span className={cn(
                    "inline-flex items-center gap-2 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-2xl border backdrop-blur-md transition-shadow",
                    "bg-background/95 border-primary/20",
                    theme.text,
                    "shadow-primary/20"
                )}>
                    <Sparkles className="h-3.5 w-3.5 animate-pulse text-primary" />
                    Show Stencils
                </span>
            </div>
        </div>
    )
}
