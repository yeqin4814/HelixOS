"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"

interface LineageContextPanelProps {
    isVisible: boolean
    onClose: () => void
    title: string
    icon: React.ReactNode
    iconContainerClassName?: string
    children: React.ReactNode
    className?: string
}

export function LineageContextPanel({
    isVisible,
    onClose,
    title,
    icon,
    iconContainerClassName,
    children,
    className
}: LineageContextPanelProps) {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    className={cn(
                        "bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-2xl p-6 relative group",
                        className
                    )}
                >
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Close panel"
                        className="absolute top-2 right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={onClose}
                    >
                        <X className="h-3.5 w-3.5 text-slate-400" />
                    </Button>

                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <div className={cn("p-1.5 rounded-lg", iconContainerClassName)}>
                                {icon}
                            </div>
                            <h3 className="font-bold text-slate-900 text-balance">{title}</h3>
                        </div>
                    </div>

                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    )
}
