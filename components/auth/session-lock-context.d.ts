import { ReactNode } from "react";
interface SessionLockContextType {
    isLocked: boolean;
    unlock: () => void;
}
export declare function shouldBypassSessionLock(pathname: string, env?: string): boolean;
export declare function SessionLockProvider({ children }: {
    children: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
export declare function useSessionLock(): SessionLockContextType;
//# sourceMappingURL=session-lock-context.d.ts.map