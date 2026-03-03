"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface JarvisOrbProps {
    isListening?: boolean;
    isProcessing?: boolean;
    isSpeaking?: boolean;
    onClick?: () => void;
}

export function JarvisOrb({ isListening, isProcessing, isSpeaking, onClick }: JarvisOrbProps) {
    return (
        <div className="relative flex items-center justify-center h-80 w-80 cursor-pointer group" onClick={onClick}>
            {/* Outer Ring - Constant Rotation */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-primary/20 border-dashed"
            />

            {/* Middle Ring - Dynamic Scaling */}
            <motion.div
                animate={{
                    scale: isListening ? [1, 1.1, 1] : 1,
                    opacity: isListening ? 0.8 : 0.3
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute inset-4 rounded-full border-[2px] border-primary/40 shadow-[0_0_30px_rgba(var(--primary),0.2)]"
            />

            {/* Inner Core - The "Eye" */}
            <div className="relative h-40 w-40 rounded-full flex items-center justify-center overflow-hidden">
                {/* Background Glow */}
                <div className="absolute inset-0 bg-primary/10 blur-xl group-hover:bg-primary/20 transition-colors duration-500" />

                {/* Core Sphere */}
                <motion.div
                    animate={{
                        scale: isProcessing ? [1, 1.05, 1] : isSpeaking ? [1, 1.15, 1] : 1,
                        boxShadow: isProcessing
                            ? "0 0 40px rgba(var(--primary), 0.6)"
                            : "0 0 20px rgba(var(--primary), 0.3)"
                    }}
                    transition={{
                        duration: isSpeaking ? 0.5 : 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="h-32 w-32 rounded-full bg-slate-950 border border-primary/50 flex items-center justify-center relative z-10 overflow-hidden"
                >
                    {/* Interior Pulse/Lines */}
                    <AnimatePresence>
                        {(isListening || isSpeaking) && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex gap-1 items-center"
                            >
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <motion.div
                                        key={i}
                                        animate={{
                                            height: isSpeaking ? [8, 24, 12, 32, 8] : [4, 12, 4]
                                        }}
                                        transition={{
                                            duration: 0.5,
                                            repeat: Infinity,
                                            delay: i * 0.1,
                                            ease: "easeInOut"
                                        }}
                                        className="w-1 bg-primary rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                                    />
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Processing Ring */}
                    {isProcessing && (
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-2 border-t-2 border-primary rounded-full"
                        />
                    )}

                    {!isListening && !isSpeaking && !isProcessing && (
                        <motion.div
                            animate={{ opacity: [0.4, 0.8, 0.4] }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="h-1 w-8 bg-primary/60 rounded-full"
                        />
                    )}
                </motion.div>
            </div>

            {/* Aura/Signal Text */}
            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                <motion.span
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-[11px] font-black uppercase tracking-[0.4em] text-primary"
                >
                    J.A.R.V.I.S
                </motion.span>
                <div className="flex items-center gap-2">
                    <div className={cn("h-1.5 w-1.5 rounded-full", isListening ? "bg-red-500 animate-pulse" : "bg-emerald-500")} />
                    <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest leading-none">
                        {isListening ? "Listening..." : "Standing By"}
                    </span>
                </div>
            </div>
        </div>
    )
}
