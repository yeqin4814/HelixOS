import * as React from "react";
export type ToastType = "success" | "error" | "info";
interface Toast {
    id: string;
    title: string;
    description?: string;
    type: ToastType;
}
interface ToastContextType {
    showToast: (toast: Omit<Toast, "id">) => void;
}
export declare function useToast(): ToastContextType;
export declare function ToastProvider({ children }: {
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=toast.d.ts.map