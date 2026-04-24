import { FindingCard } from "@/types/research";
import { KnowledgeRelationship } from "@/types/research-kg";
export interface GapInsight {
    type: 'contradiction' | 'missing_link' | 'critique_cluster' | 'opportunity';
    title: string;
    description: string;
    evidenceIds: string[];
    confidence: number;
}
/**
 * Performs graph-aware synthesis by identifying structural anomalies
 * and semantic friction points (e.g. contradictions, extensions).
 */
export declare function analyzeResearchGaps(nodes: FindingCard[], edges: KnowledgeRelationship[]): Promise<GapInsight[]>;
//# sourceMappingURL=graph-synthesis.d.ts.map