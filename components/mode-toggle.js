"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/atomic/button";
export function ModeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);
    // Ensure we only render the toggle after the component is mounted to avoid hydration mismatch
    React.useEffect(() => {
        setMounted(true);
    }, []);
    if (!mounted) {
        return (_jsx(Button, { variant: "ghost", size: "icon", className: "rounded-full w-10 h-10 opacity-0", children: _jsx(Sun, { className: "h-[1.2rem] w-[1.2rem]" }) }));
    }
    return (_jsxs(Button, { variant: "ghost", size: "icon", className: "rounded-full w-10 h-10 hover:bg-muted transition-colors relative", onClick: () => setTheme(theme === "dark" ? "light" : "dark"), children: [_jsx(Sun, { className: "h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" }), _jsx(Moon, { className: "absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" }), _jsx("span", { className: "sr-only", children: "Toggle theme" })] }));
}
//# sourceMappingURL=mode-toggle.js.map