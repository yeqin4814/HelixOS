/**
 * Reciprocal Rank Fusion (RRF) Implementation
 *
 * Combines multiple ranked lists into a single consensus score.
 * Follows the standard RRF algorithm: Sum( 1 / (k + rank) )
 */
export declare class RetrievalFusion {
    private k;
    constructor(k?: number);
    /**
     * Fuses multiple sets of findings into a single ranked list.
     */
    fuse(resultSets: any[][]): any[];
}
//# sourceMappingURL=retrieval-fusion.d.ts.map