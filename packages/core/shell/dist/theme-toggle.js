"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { motion, AnimatePresence } from "framer-motion";
export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const toggleTheme = () => {
        setTheme(theme === "dark" ? "light" : "dark");
    };
    return (_jsxs("button", { onClick: toggleTheme, className: "group relative flex h-9 w-9 items-center justify-center rounded-xl bg-card border border-border shadow-sm transition-all hover:border-primary/50 hover:bg-muted/50 focus-ring overflow-hidden", "aria-label": "Toggle Theme", children: [_jsx(AnimatePresence, { mode: "wait", initial: false, children: theme === "dark" ? (_jsx(motion.div, { initial: { y: 20, opacity: 0, rotate: 45 }, animate: { y: 0, opacity: 1, rotate: 0 }, exit: { y: -20, opacity: 0, rotate: -45 }, transition: { duration: 0.2, ease: "easeInOut" }, children: _jsx(Moon, { className: "h-4 w-4 text-primary fill-primary/10" }) }, "moon")) : (_jsx(motion.div, { initial: { y: 20, opacity: 0, rotate: 45 }, animate: { y: 0, opacity: 1, rotate: 0 }, exit: { y: -20, opacity: 0, rotate: -45 }, transition: { duration: 0.2, ease: "easeInOut" }, children: _jsx(Sun, { className: "h-4 w-4 text-warning fill-amber-500/10" }) }, "sun")) }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" })] }));
}
//# sourceMappingURL=theme-toggle.js.map