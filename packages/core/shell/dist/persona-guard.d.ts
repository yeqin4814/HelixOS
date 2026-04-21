import React from "react";
interface PersonaGuardProps {
    children: React.ReactNode;
    requiredRole?: "admin" | "business_user" | "operations_lead" | "cdo" | "scientist" | "medtech_user" | "president" | "any";
    blockOperationsLead?: boolean;
}
export declare function PersonaGuard({ children, requiredRole, blockOperationsLead }: PersonaGuardProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=persona-guard.d.ts.map