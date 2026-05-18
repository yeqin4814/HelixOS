"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Mic, LayoutDashboard, BrainCircuit, X, Zap, Binary } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCDOTheater } from "./voice-agent-context"
import { usePathname } from "next/navigation"

/**
 * CDO Command FAB — Floating action button for the CDO's Modal Theater.
 *
 * Lives exclusively on non-CDO routes. Opens the theater to the
 * daily briefing by default, with hover shortcuts for Voice and Agents.
 *
 * Design: Teal brand, hexagonal-inspired, animated gradient ring.
 */

export function CDOCommandFAB() {
    const { isOpen, openTheater, closeTheater } = useCDOTheater()
    const pathname = usePathname()
    const [isHovered, setIsHovered] = useState(false)
    const [showHint, setShowHint] = useState(false)
    const isCdoRoute = pathname === "/cdo"

    // ⌘J keyboard shortcut
    useEffect(() => {
        if (isCdoRoute) {
            return
        }

        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "j") {
                e.preventDefault()
                isOpen ? closeTheater() : openTheater("briefing")
            }
        }
        window.addEventListener("keydown", handler)
        return () => window.removeEventListener("keydown", handler)
    }, [closeTheater, isCdoRoute, isOpen, openTheater])

    // Show hint on mount
    useEffect(() => {
        if (isCdoRoute) {
            return
        }

        const show = setTimeout(() => setShowHint(true), 2000)
        const hide = setTimeout(() => setShowHint(false), 8000)
        return () => { clearTimeout(show); clearTimeout(hide) }
    }, [isCdoRoute])

    const handleClick = useCallback(() => {
        isOpen ? closeTheater() : openTheater("briefing")
    }, [isOpen, openTheater, closeTheater])

    if (isCdoRoute) return null;

    return (
        <div className="fixed bottom-8 right-8 z-[9500] flex flex-col items-end gap-3">
            {/* Hover shortcuts */}
            <AnimatePresence>
                {isHovered && !isOpen && (
                    <>
                        <motion.button
                            initial={{ opacity: 0, scale: 0.5, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.5, y: 10 }}
                            transition={{ delay: 0.1 }}
                            onClick={() => openTheater("voice")}
                            className="h-10 w-10 rounded-lg bg-slate-900/80 dark:bg-white/5 border border-white/10 shadow-xl flex items-center justify-center text-slate-400 hover:text-teal-400 hover:bg-slate-800 dark:hover:bg-white/10 transition-all backdrop-blur-xl"
                            aria-label="Voice command"
                        >
                            <Mic className="h-4 w-4" />
                        </motion.button>
                        <motion.button
                            initial={{ opacity: 0, scale: 0.5, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.5, y: 10 }}
                            transition={{ delay: 0.05 }}
                            onClick={() => openTheater("agent-drill")}
                            className="h-10 w-10 rounded-lg bg-slate-900/80 dark:bg-white/5 border border-white/10 shadow-xl flex items-center justify-center text-slate-400 hover:text-teal-400 hover:bg-slate-800 dark:hover:bg-white/10 transition-all backdrop-blur-xl"
                            aria-label="Agent roster"
                        >
                            <BrainCircuit className="h-4 w-4" />
                        </motion.button>
                    </>
                )}
            </AnimatePresence>

            {/* Tooltip */}
            <AnimatePresence>
                {showHint && !isOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="absolute bottom-16 right-0 px-3 py-2 rounded-lg bg-slate-900/90 dark:bg-white/10 border border-white/10 shadow-xl text-xs font-medium text-white dark:text-slate-200 whitespace-nowrap backdrop-blur-xl"
                    >
                        <div className="flex items-center gap-2">
                            <span>Open CDO Theater</span>
                            <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/20 text-[9px] font-mono text-slate-300">⌘J</kbd>
                        </div>
                        <div className="absolute bottom-[-5px] right-6 w-2.5 h-2.5 bg-slate-900/90 dark:bg-white/10 border-r border-b border-white/10 rotate-45" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main FAB */}
            <div
                className="relative"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => { setIsHovered(false); setShowHint(false) }}
            >
                {/* Gradient ring */}
                {!isOpen && (
                    <motion.div
                        className="absolute -inset-1 rounded-full bg-gradient-to-r from-teal-400 via-teal-500 to-indigo-500 opacity-60"
                        animate={{
                            scale: [1, 1.15, 1],
                            opacity: [0.3, 0.6, 0.3],
                            rotate: [0, 360],
                        }}
                        transition={{
                            scale: { repeat: Infinity, duration: 3, ease: "easeInOut" },
                            opacity: { repeat: Infinity, duration: 3, ease: "easeInOut" },
                            rotate: { repeat: Infinity, duration: 8, ease: "linear" },
                        }}
                        style={{ filter: "blur(8px)" }}
                    />
                )}

                <motion.button
                    onClick={handleClick}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    className={cn(
                        "relative h-14 w-14 rounded-full flex items-center justify-center shadow-2xl transition-all",
                        isOpen
                            ? "bg-slate-800 border border-white/10 text-white"
                            : "bg-teal-500 text-white shadow-teal-500/40"
                    )}
                    aria-label={isOpen ? "Close CDO Theater" : "Open CDO Theater"}
                >
                    <AnimatePresence mode="wait">
                        {isOpen ? (
                            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                                <X className="h-5 w-5" />
                            </motion.div>
                        ) : (
                            <motion.div key="open" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                                <Binary className="h-5 w-5" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.button>
            </div>
        </div>
    )
}
