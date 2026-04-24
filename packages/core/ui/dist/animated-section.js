"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { motion } from "framer-motion";
export function AnimatedSection({ children, delay = 0, className, animation = "fade-up" }) {
    const variants = {
        "fade-up": { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } },
        "fade-in": { initial: { opacity: 0 }, animate: { opacity: 1 } },
        "fade-left": { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 } },
        "fade-right": { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 } },
    };
    return (_jsx(motion.div, { initial: variants[animation].initial, animate: variants[animation].animate, transition: { duration: 0.5, delay }, className: className, children: children }));
}
//# sourceMappingURL=animated-section.js.map