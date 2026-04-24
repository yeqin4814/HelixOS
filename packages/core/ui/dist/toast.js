"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
const ToastContext = React.createContext(undefined);
export function useToast() {
    const context = React.useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}
export function ToastProvider({ children }) {
    const [toasts, setToasts] = React.useState([]);
    const showToast = React.useCallback((toast) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, Object.assign(Object.assign({}, toast), { id })]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 5000);
    }, []);
    return (_jsxs(ToastContext.Provider, { value: { showToast }, children: [children, _jsx("div", { className: "fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-md w-full pointer-events-none", role: "region", "aria-live": "polite", "aria-label": "Notifications", children: toasts.map((toast) => (_jsxs("div", { role: toast.type === "error" ? "alert" : "status", className: cn("pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-2xl animate-in slide-in-from-right-full duration-300", toast.type === "success" && "bg-emerald-50 border-emerald-200 text-emerald-900", toast.type === "error" && "bg-destructive/5 border-destructive/20 text-destructive", toast.type === "info" && "bg-blue-50 border-blue-200 text-blue-900"), children: [_jsxs("div", { className: "mt-0.5", "aria-hidden": "true", children: [toast.type === "success" && _jsx(CheckCircle2, { className: "h-5 w-5 text-success" }), toast.type === "error" && _jsx(AlertCircle, { className: "h-5 w-5 text-destructive" }), toast.type === "info" && _jsx(Info, { className: "h-5 w-5 text-blue-500" })] }), _jsxs("div", { className: "flex-1", children: [_jsx("h4", { className: "text-sm font-bold", children: toast.title }), toast.description && (_jsx("p", { className: "text-xs opacity-80 mt-1 leading-relaxed", children: toast.description }))] }), _jsx("button", { onClick: () => setToasts((prev) => prev.filter((t) => t.id !== toast.id)), className: "opacity-50 hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-black/5", "aria-label": `Dismiss ${toast.title}`, children: _jsx(X, { className: "h-4 w-4" }) })] }, toast.id))) })] }));
}
//# sourceMappingURL=toast.js.map