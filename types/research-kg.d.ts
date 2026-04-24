import { FindingCard } from './research';
export type SemanticRole = 'baseline' | 'extension' | 'critique' | 'contrast' | 'support' | 'prerequisite' | 'implementation' | 'contradiction';
export interface KnowledgeRelationship {
    id: string;
    fromId: string;
    toId: string;
    role: SemanticRole;
    contextSnippet?: string;
    confidence: number;
}
export interface ResearchGraph {
    nodes: FindingCard[];
    edges: KnowledgeRelationship[];
    lastExtractionAt: Date;
    metadata?: {
        beamWidth?: number;
        innovationPoints?: string[];
    };
}
//# sourceMappingURL=research-kg.d.ts.map