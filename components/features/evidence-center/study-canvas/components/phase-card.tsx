import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Check, Lock } from "lucide-react"

interface PhaseCardProps {
    title: string
    active?: boolean
    locked?: boolean
    lockedReason?: string
    onClick?: () => void
}

export function PhaseCard({ 
    title, 
    active = false,
    locked = false,
    lockedReason,
    onClick
}: PhaseCardProps) {
    return (
        <button
            onClick={!locked ? onClick : undefined}
            disabled={locked && !active}
            title={lockedReason}
            className={cn(
                "flex-1 min-w-[160px] relative group overflow-hidden transition-all duration-500",
                "rounded-[2rem] p-6 border-b-4", 
                active 
                    ? "bg-[#00F2FF]/10 border-[#00F2FF]/60 text-white shadow-[0_0_30px_rgba(0,242,255,0.1)] scale-[1.02] -translate-y-1" 
                    : locked 
                        ? "bg-white/[0.02] border-white/[0.05] text-white/20 cursor-not-allowed opacity-40 grayscale"
                        : "bg-white/[0.03] border-white/[0.1] text-white/40 hover:bg-white/[0.05] hover:border-white/[0.2] hover:text-white/60"
            )}
        >
            {/* Background Grain/Noise for Glassmorphism */}
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'url("https://grains.helix.io/noise.png")' }} />
            
            {/* Phase Selection Indicators */}
            <div className="flex flex-col items-center gap-3">
                <div className={cn(
                    "h-10 w-10 rounded-2xl flex items-center justify-center transition-all duration-700",
                    active ? "bg-[#00F2FF] text-[#0A0B10] shadow-[0_0_20px_rgba(0,242,255,0.6)]" : "bg-white/5"
                )}>
                   {active ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}><Check className="h-5 w-5 stroke-[3]" /></motion.div> : locked ? <Lock className="h-4 w-4" /> : <div className="h-1 w-4 bg-white/20 rounded-full" />}
                </div>
                
                <span className={cn(
                    "text-[10px] font-black uppercase tracking-[0.2em] italic transition-colors duration-500",
                    active ? "text-[#00F2FF]" : "text-white/40"
                )}>
                    {title}
                </span>
            </div>

            {/* Active Pulsing Indicator */}
            {active && (
                <div className="absolute top-4 right-4 h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F2FF] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00F2FF]" />
                </div>
            )}
        </button>
    )
}
