import { ReactNode } from "react";
interface AnimatedSectionProps {
    children: ReactNode;
    delay?: number;
    className?: string;
    animation?: "fade-up" | "fade-in" | "fade-left" | "fade-right";
}
export declare function AnimatedSection({ children, delay, className, animation }: AnimatedSectionProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=animated-section.d.ts.map