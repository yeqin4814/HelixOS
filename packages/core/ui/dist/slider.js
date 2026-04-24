"use client";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";
function Slider(_a) {
    var { className, defaultValue, value, min = 0, max = 100, step = 1 } = _a, props = __rest(_a, ["className", "defaultValue", "value", "min", "max", "step"]);
    const _values = React.useMemo(() => (value ? value : defaultValue ? defaultValue : [min]), [value, defaultValue, min]);
    return (_jsxs(SliderPrimitive.Root, Object.assign({ "data-slot": "slider", defaultValue: defaultValue, value: value, min: min, max: max, step: step, className: cn("relative flex w-full touch-none select-none items-center", className) }, props, { children: [_jsx(SliderPrimitive.Track, { "data-slot": "slider-track", className: "bg-secondary relative h-1.5 w-full grow overflow-hidden rounded-full border border-white/10", children: _jsx(SliderPrimitive.Range, { "data-slot": "slider-range", className: "absolute h-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" }) }), _values.map((_, index) => (_jsx(SliderPrimitive.Thumb, { "data-slot": "slider-thumb", className: "border-primary bg-background ring-ring/50 block h-4 w-4 rounded-full border shadow-sm transition-[color,box-shadow] hover:ring-4 focus-visible:outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50" }, index)))] })));
}
export { Slider };
//# sourceMappingURL=slider.js.map