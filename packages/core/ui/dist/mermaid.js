"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
mermaid.initialize({
    startOnLoad: true,
    theme: 'base',
    themeVariables: {
        primaryColor: '#0460a9',
        primaryTextColor: '#fff',
        primaryBorderColor: '#0460a9',
        lineColor: '#0460a9',
        secondaryColor: '#f8fafc',
        tertiaryColor: '#fff',
        darkMode: false, // Default will be handled by base theme
    },
    securityLevel: 'loose',
});
export const Mermaid = ({ chart }) => {
    const ref = useRef(null);
    const [svg, setSvg] = useState("");
    useEffect(() => {
        if (ref.current && chart) {
            mermaid.render(`mermaid-${Math.random().toString(36).substr(2, 9)}`, chart)
                .then(({ svg }) => {
                setSvg(svg);
            })
                .catch((error) => {
                console.error("Mermaid error:", error);
            });
        }
    }, [chart]);
    return (_jsx("div", { ref: ref, className: "flex justify-center my-6 p-4 bg-muted/20 rounded-2xl border border-border/40 overflow-x-auto no-scrollbar", dangerouslySetInnerHTML: { __html: svg } }));
};
//# sourceMappingURL=mermaid.js.map