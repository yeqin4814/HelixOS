import { ReactNode } from "react";
import type { UserRole } from "@/components/auth-context";
interface DemoRoleContextType {
    demoRole: UserRole | null;
    isHydrated: boolean;
    updateDemoRole: (role: UserRole | null) => void;
}
export declare function DemoRoleProvider({ children }: {
    children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function useDemoRole(): DemoRoleContextType;
export {};
//# sourceMappingURL=demo-role-context.d.ts.map