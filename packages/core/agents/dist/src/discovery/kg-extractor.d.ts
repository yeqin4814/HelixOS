import { FindingCard } from '@/types/research';
import { KnowledgeRelationship } from '@/types/research-kg';
/**
 * KG Extractor Agent (GoAI-inspired)
 * Analyzes pairs of research findings to discover latent semantic relationships.
 */
export declare function extractRelationships(source: FindingCard, targets: FindingCard[]): Promise<KnowledgeRelationship[]>;
//# sourceMappingURL=kg-extractor.d.ts.map