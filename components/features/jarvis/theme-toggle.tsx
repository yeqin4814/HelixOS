"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
    const { setTheme, theme } = useTheme()
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    return (
        <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10 backdrop-blur-md">
            {[
                { id: "light", icon: Sun, label: "Light" },
                { id: "dark", icon: Moon, label: "Dark" },
            ].map((t) => (
                <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={cn(
                        "relative group flex items-center justify-center h-8 w-8 rounded-lg transition-all",
                        theme === t.id ? "bg-teal-500/20 text-teal-500 shadow-[0_0_10px_rgba(45,212,191,0.2)]" : "text-slate-400 hover:text-white"
                    )}
                >
                    {theme === t.id && (
                        <motion.div
                            layoutId="theme-active"
                            className="absolute inset-0 bg-teal-500/10 rounded-lg border border-teal-500/20"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                    )}
                    <t.icon className="h-4 w-4 relative z-10" />
                    <span className="sr-only">{t.label} mode</span>
                </button>
            ))}
        </div>
    )
}
