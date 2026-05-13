"use client"

import * as React from "react"
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToastType = "success" | "error" | "info"

interface Toast {
    id: string
    title: string
    description?: string
    type: ToastType
}

interface ToastContextType {
    showToast: (toast: Omit<Toast, "id">) => void
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined)

export { ToastContext }

export function useToast() {
    const context = React.useContext(ToastContext)
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider")
    }
    return context
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = React.useState<Toast[]>([])

    const showToast = React.useCallback((toast: Omit<Toast, "id">) => {
        const id = Math.random().toString(36).substring(2, 9)
        setToasts((prev) => [...prev, { ...toast, id }])
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id))
        }, 5000)
    }, [])

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div
                className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-md w-full pointer-events-none"
                role="region"
                aria-live="polite"
                aria-label="Notifications"
            >
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        role={toast.type === "error" ? "alert" : "status"}
                        className={cn(
                            "pointer-events-auto flex items-start gap-3 p-4 rounded-lg border shadow-2xl animate-in slide-in-from-right-full duration-300",
                            toast.type === "success" && "bg-emerald-50 border-emerald-200 text-emerald-900",
                            toast.type === "error" && "bg-destructive/5 border-destructive/20 text-destructive",
                            toast.type === "info" && "bg-blue-50 border-blue-200 text-blue-900"
                        )}
                    >
                        <div className="mt-0.5" aria-hidden="true">
                            {toast.type === "success" && <CheckCircle2 className="h-5 w-5 text-success" />}
                            {toast.type === "error" && <AlertCircle className="h-5 w-5 text-destructive" />}
                            {toast.type === "info" && <Info className="h-5 w-5 text-blue-500" />}
                        </div>
                        <div className="flex-1">
                            <h4 className="text-sm font-bold">{toast.title}</h4>
                            {toast.description && (
                                <p className="text-xs opacity-80 mt-1 leading-relaxed">
                                    {toast.description}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                            className="opacity-50 hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-black/5"
                            aria-label={`Dismiss ${toast.title}`}
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}
