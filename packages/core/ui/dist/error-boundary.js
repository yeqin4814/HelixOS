"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";
export class ErrorBoundary extends Component {
    constructor() {
        super(...arguments);
        this.state = {
            hasError: false
        };
        this.resetError = () => {
            this.setState({ hasError: false });
        };
    }
    static getDerivedStateFromError(_) {
        return { hasError: true };
    }
    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error in ErrorBoundary:", error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return this.props.fallback || (_jsxs("div", { className: cn("flex flex-col items-center justify-center p-8 rounded-3xl border border-destructive/20 bg-destructive/5 text-center space-y-4", this.props.className), children: [_jsx("div", { className: "p-3 rounded-full bg-destructive/10", children: _jsx(AlertCircle, { className: "h-8 w-8 text-destructive" }) }), _jsxs("div", { className: "space-y-2", children: [_jsx("h3", { className: "text-lg font-semibold text-foreground", children: "Something went wrong" }), _jsx("p", { className: "text-sm text-muted-foreground max-w-[250px]", children: "A module error occurred. This doesn't affect the rest of the application." })] }), _jsxs(Button, { onClick: this.resetError, variant: "outline", size: "sm", className: "mt-2", children: [_jsx(RotateCcw, { className: "h-4 w-4 mr-2" }), "Try again"] })] }));
        }
        return this.props.children;
    }
}
//# sourceMappingURL=error-boundary.js.map