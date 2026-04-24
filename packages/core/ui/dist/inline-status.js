'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { AUTO_DISMISS_MS } from '@/lib/feedback/inline-feedback';
export function InlineStatus({ feedback, className = '', autoDismiss = false, onDismiss, }) {
    const timerRef = useRef(null);
    useEffect(() => {
        if (autoDismiss && feedback.status === 'success' && onDismiss) {
            timerRef.current = setTimeout(onDismiss, AUTO_DISMISS_MS);
            return () => {
                if (timerRef.current)
                    clearTimeout(timerRef.current);
            };
        }
    }, [autoDismiss, feedback.status, onDismiss]);
    if (feedback.status === 'idle')
        return null;
    if (feedback.status === 'loading') {
        return (_jsxs("span", { role: "status", className: `inline-flex items-center gap-1.5 text-sm text-muted-foreground ${className}`, children: [_jsxs("svg", { className: "h-4 w-4 animate-spin", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" })] }), feedback.message && _jsx("span", { children: feedback.message })] }));
    }
    if (feedback.status === 'success') {
        return (_jsxs("span", { role: "status", className: `inline-flex items-center gap-1.5 text-sm text-green-600 ${className}`, children: [_jsx("svg", { className: "h-4 w-4", viewBox: "0 0 20 20", fill: "currentColor", children: _jsx("path", { fillRule: "evenodd", d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z", clipRule: "evenodd" }) }), feedback.message && _jsx("span", { children: feedback.message })] }));
    }
    // error
    return (_jsxs("span", { role: "alert", className: `inline-flex items-center gap-1.5 text-sm text-destructive ${className}`, children: [_jsx("svg", { className: "h-4 w-4", viewBox: "0 0 20 20", fill: "currentColor", children: _jsx("path", { fillRule: "evenodd", d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z", clipRule: "evenodd" }) }), feedback.message && _jsx("span", { children: feedback.message }), onDismiss && (_jsx("button", { type: "button", onClick: onDismiss, "aria-label": "Dismiss", className: "ml-1 text-muted-foreground hover:text-foreground", children: "\u2715" }))] }));
}
//# sourceMappingURL=inline-status.js.map