export declare const validateCDISCMapping: import("ai").Tool<any, {
    valid: any;
    standard: any;
    variable: any;
    feedback: string;
    requirements: string[];
}>;
export declare const getOMOPConceptMapping: import("ai").Tool<any, {
    term: any;
    mapping: any;
    confidence: number;
    recommendedAction: string;
}>;
export declare const fetchRegulatoryGuardrails: import("ai").Tool<any, {
    domain: any;
    action: any;
    guardrail: any;
    compliant: boolean;
}>;
//# sourceMappingURL=standards-tools.d.ts.map