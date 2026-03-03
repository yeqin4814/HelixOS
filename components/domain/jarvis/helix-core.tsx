"use client"

import React, { useRef, useMemo } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, PerspectiveCamera, Points, PointMaterial } from "@react-three/drei"
import * as THREE from "three"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const Ring = ({
    size,
    strokeWidth = 1,
    dashArray,
    duration = 10,
    reverse = false,
    opacity = 0.2,
    className
}: {
    size: number,
    strokeWidth?: number,
    dashArray?: string,
    duration?: number,
    reverse?: boolean,
    opacity?: number,
    className?: string
}) => (
    <motion.svg
        viewBox="0 0 100 100"
        className={cn("absolute inset-0 w-full h-full pointer-events-none", className)}
        style={{ opacity }}
        animate={{ rotate: reverse ? -360 : 360 }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
    >
        <circle
            cx="50"
            cy="50"
            r={size}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
            strokeLinecap="round"
        />
    </motion.svg>
)

export function HelixCore({ isProcessing = false }: { isProcessing?: boolean }) {
    return (
        <div className="relative h-[550px] w-[550px] flex items-center justify-center transition-all duration-700">
            {/* Atmosphere/Glow Layer */}
            <div className="absolute inset-0 bg-teal-500/5 dark:bg-teal-500/10 rounded-full blur-[120px] animate-pulse" />

            {/* JARVIS Core Rings */}
            <div className="relative w-full h-full flex items-center justify-center text-teal-600/40 dark:text-teal-400/30">
                {/* Outer Bracket Ring */}
                <Ring size={48} strokeWidth={0.5} dashArray="1, 15" duration={60} opacity={0.15} />

                {/* Tactical Measurement Ring */}
                <Ring size={42} strokeWidth={2} dashArray="2, 8" duration={25} opacity={0.2} />

                {/* Data Processing Ring */}
                <Ring size={38} strokeWidth={1} dashArray="40, 120" duration={15} reverse opacity={0.4} className="text-teal-500 dark:text-teal-300" />

                {/* Inner Nav Ring */}
                <Ring size={32} strokeWidth={0.5} dashArray="5, 5" duration={40} opacity={0.1} />

                {/* Secondary Processing Ring */}
                <Ring size={28} strokeWidth={3} dashArray="10, 100" duration={8} opacity={0.3} className="text-teal-600 dark:text-teal-400" />

                {/* The Sentient Center */}
                <div className="relative h-40 w-40 flex items-center justify-center">
                    <motion.div
                        animate={{
                            scale: isProcessing ? [1, 1.1, 1] : [1, 1.05, 1],
                            opacity: isProcessing ? [0.4, 0.7, 0.4] : [0.2, 0.4, 0.2]
                        }}
                        transition={{ duration: isProcessing ? 1 : 3, repeat: Infinity }}
                        className="absolute inset-0 bg-teal-500 rounded-full blur-2xl"
                    />

                    {/* Inner Core Glass */}
                    <div className="relative h-24 w-24 rounded-full border border-teal-500/30 bg-teal-500/5 backdrop-blur-md flex items-center justify-center shadow-[0_0_30px_rgba(45,212,191,0.2)]">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-2 border-t-2 border-teal-500 rounded-full"
                        />
                        <div className="h-12 w-12 rounded-full border border-teal-500/50 flex items-center justify-center">
                            <div className="h-4 w-4 rounded-full bg-teal-500 shadow-[0_0_15px_rgba(45,212,191,0.8)] animate-pulse" />
                        </div>
                    </div>

                    {/* Scanning Line */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 origin-center"
                    >
                        <div className="absolute top-1/2 left-1/2 w-[180px] h-[1px] bg-gradient-to-r from-teal-500/0 via-teal-500/50 to-teal-500/0 -translate-y-1/2" />
                    </motion.div>
                </div>
            </div>

            {/* Central HUD Ticker */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4 mt-[420px]"
                >
                    <div className="flex items-center gap-2 bg-white/40 dark:bg-slate-950/40 backdrop-blur-md px-6 py-2 rounded-full border border-slate-200 dark:border-teal-500/20 shadow-[0_0_20px_rgba(45,212,191,0.1)] transition-colors duration-700">
                        <div className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-600 dark:text-teal-400">
                            JARVIS
                        </span>
                    </div>
                    <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-white/20 dark:bg-slate-950/20 px-4 py-1 rounded-md border border-slate-200 dark:border-slate-800 transition-colors duration-700">
                        Awaiting CDO Directive
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
