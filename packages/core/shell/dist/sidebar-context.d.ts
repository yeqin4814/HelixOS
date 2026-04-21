import React from "react";
interface SidebarContextType {
    isCollapsed: boolean;
    setIsCollapsed: (value: boolean) => void;
    toggleSidebar: () => void;
    isMobile: boolean;
}
export declare function SidebarProvider({ children }: {
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function useSidebar(): SidebarContextType;
export {};
//# sourceMappingURL=sidebar-context.d.ts.map