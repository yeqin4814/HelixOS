"use client";

import React from "react";
import { Bell, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface SignalBeaconProps {
    hasNewSignals: boolean;
    isScanning: boolean;
    onClick: () => void;
    className?: string;
}

export function SignalBeacon({ hasNewSignals, isScanning, onClick, className }: SignalBeaconProps) {
    return (
        <div className={cn("relative flex items-center gap-3", className)}>
            <AnimatePresence>
                {isScanning && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-blue-400 font-medium"
                    >
                        <Zap className="w-3 h-3 animate-pulse" />
                        Scanning for Alpha...
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={onClick}
                data-testid="signal-beacon"
                className={cn(
                    "relative p-2 rounded-full border transition-all duration-300 group",
                    hasNewSignals 
                        ? "bg-blue-500/10 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                        : "bg-white/5 border-white/10 hover:border-white/20"
                )}
            >
                <Bell className={cn(
                    "w-5 h-5 transition-colors",
                    hasNewSignals ? "text-blue-400" : "text-slate-400 group-hover:text-slate-200"
                )} />

                {hasNewSignals && (
                    <>
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-0 right-0 w-3 h-3 bg-blue-500 rounded-full border-2 border-[#0f171c] shadow-lg"
                        />
                        <span className="absolute inset-0 rounded-full animate-ping bg-blue-500/20" />
                    </>
                )}
            </button>
        </div>
    );
}
