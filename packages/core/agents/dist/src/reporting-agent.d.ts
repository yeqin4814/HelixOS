/**
 * Reporting Agent logic for automated CSR generation.
 */
export interface ReportSection {
    id: string;
    title: string;
    content: string;
    status: "draft" | "reviewed" | "locked";
    citations: string[];
}
export interface CSRDraft {
    studyId: string;
    studyTitle: string;
    abstract: string;
    sections: ReportSection[];
    complianceScore: number;
    digitalSignature?: string;
}
/**
 * Generate a CSR (Clinical Study Report) through Reporting Graph Orchestration
 */
export declare function generateCSRDraft(studyId: string, studyTitle: string, results: any): Promise<any>;
/**
 * Legacy interface wrapper for backward compatibility
 */
export declare function generateCSRDraftLegacy(studyId: string, studyTitle: string, results: any): Promise<any>;
//# sourceMappingURL=reporting-agent.d.ts.map