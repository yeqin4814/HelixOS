"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Shield, ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { Input } from "@/components/atomic/input";
import { cn } from "@/lib/utils";
export function LockScreen({ onUnlock }) {
    const [password, setPassword] = useState("");
    const [error, setError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(false);
        // Artificial delay for security feeling
        await new Promise(resolve => setTimeout(resolve, 800));
        if (password === "HelixOS2026") {
            onUnlock();
        }
        else {
            setError(true);
            setIsLoading(false);
        }
    };
    return (_jsx("div", { className: "fixed inset-0 z-[10000] flex items-center justify-center bg-background", children: _jsx("div", { className: "w-full max-w-md p-8 animate-in fade-in zoom-in-95 duration-500", children: _jsxs("div", { className: "flex flex-col items-center text-center space-y-6", children: [_jsx("div", { className: "h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center ring-8 ring-primary/5", children: _jsx(Shield, { className: "h-8 w-8 text-primary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight", children: "Helix OS" }), _jsx("p", { className: "text-muted-foreground", children: "Secure Unified Data Operating System" })] }), _jsxs("form", { onSubmit: handleSubmit, className: "w-full space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "relative", children: [_jsx(Lock, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), _jsx(Input, { type: "password", placeholder: "Enter system access code\u2026", value: password, onChange: (e) => {
                                                    setPassword(e.target.value);
                                                    setError(false);
                                                }, className: cn("pl-10 h-11 bg-muted/50 transition-all", error && "border-destructive focus-visible:ring-destructive/30"), autoFocus: true })] }), error && (_jsx("p", { className: "text-xs text-destructive font-medium animate-in slide-in-from-top-1", children: "Access denied. Invalid security code." }))] }), _jsx(Button, { type: "submit", className: "w-full h-11 font-medium transition-all hover:scale-[1.02]", disabled: isLoading || !password, children: isLoading ? "Authenticating…" : (_jsxs("span", { className: "flex items-center gap-2", children: ["Unlock System ", _jsx(ArrowRight, { className: "h-4 w-4" })] })) })] }), _jsxs("div", { className: "pt-8 text-xs text-muted-foreground/60 space-y-4", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { children: "Authorized Personnel Only" }), _jsx("p", { children: "Restricted Access - Level 5 Security Clearance Required" })] }), process.env.NODE_ENV !== 'production' && (_jsx("button", { type: "button", onClick: onUnlock, className: "text-[10px] font-bold uppercase tracking-widest text-primary/40 hover:text-primary transition-colors border-b border-primary/20", children: "Development Access Bypass" }))] })] }) }) }));
}
//# sourceMappingURL=lock-screen.js.map