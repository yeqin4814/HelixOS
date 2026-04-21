"use client"

import { motion } from "framer-motion"
import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface AnimatedSectionProps {
    children: ReactNode
    delay?: number
    className?: string
    animation?: "fade-up" | "fade-in" | "fade-left" | "fade-right"
}

export function AnimatedSection({ children, delay = 0, className, animation = "fade-up" }: AnimatedSectionProps) {
    const variants = {
        "fade-up": { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } },
        "fade-in": { initial: { opacity: 0 }, animate: { opacity: 1 } },
        "fade-left": { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 } },
        "fade-right": { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 } },
    }

    return (
        <motion.div
            initial={variants[animation].initial}
            animate={variants[animation].animate}
            transition={{ duration: 0.5, delay }}
            className={className}
        >
            {children}
        </motion.div>
    )
}
