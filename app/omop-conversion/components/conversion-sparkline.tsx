"use client";

import { motion } from "framer-motion";

interface ConversionSparklineProps {
    density?: number;
}

/**
 * ConversionSparkline - Visualizes mapping momentum and data density.
 */
export function ConversionSparkline({ density = 0.65 }: ConversionSparklineProps) {
    return (
        <div className="flex flex-col items-end">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5 opacity-70">
                Conversion Momentum
            </div>
            <div className="flex items-center gap-3">
                <svg width="80" height="20" className="overflow-visible">
                    <motion.path
                        d="M 0 10 Q 10 2, 20 10 T 40 10 T 60 10 T 80 10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="text-indigo-500/30"
                    />
                    <motion.path
                        d="M 0 10 Q 10 2, 20 10 T 40 10 T 60 10 T 80 10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="text-indigo-500"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: density }}
                        transition={{ duration: 2, ease: "easeInOut" }}
                    />
                    <motion.circle
                        cx={80 * density}
                        cy="10"
                        r="2.5"
                        className="fill-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.8)]"
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    />
                </svg>
                <div className="flex flex-col">
                    <span className="text-[10px] font-black text-indigo-600 leading-none">
                        {(density * 100).toFixed(0)}%
                    </span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
                        Density
                    </span>
                </div>
            </div>
        </div>
    );
}
