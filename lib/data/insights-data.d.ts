export type FunctionalZone = "Clinical Development" | "Medical Affairs" | "Market Access" | "Commercial Insights" | "MedTech R&D" | "MedTech Commercial";
export interface Stencil {
    id: string;
    title: string;
    description: string;
    functionalZone: FunctionalZone;
    isCertified: boolean;
    parameters: {
        id: string;
        label: string;
        type: "select" | "range" | "text" | "boolean";
        options?: {
            label: string;
            value: string;
        }[];
        defaultValue: string | number | boolean;
    }[];
    icon: string;
}
export declare const MOCK_STENCILS: Stencil[];
//# sourceMappingURL=insights-data.d.ts.map