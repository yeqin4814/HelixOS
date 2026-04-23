/**
 * Reciprocal Rank Fusion (RRF) Implementation
 * 
 * Combines multiple ranked lists into a single consensus score.
 * Follows the standard RRF algorithm: Sum( 1 / (k + rank) )
 */
export class RetrievalFusion {
    constructor(private k: number = 60) {}

    /**
     * Fuses multiple sets of findings into a single ranked list.
     */
    fuse(resultSets: any[][]): any[] {
        const scores: Record<string, number> = {};
        const items: Record<string, any> = {};

        resultSets.forEach((set) => {
            set.forEach((item, rank) => {
                const id = item.id;
                if (!id) return;
                items[id] = item;
                
                // RRF Score calculation
                scores[id] = (scores[id] || 0) + (1 / (this.k + rank + 1));
            });
        });

        return Object.values(items)
            .map(item => ({ 
                ...item, 
                // Combine original relevance (if any) with RRF score
                relevance: (item.relevance || 0.5) * 0.7 + (scores[item.id] || 0) * 0.3,
                rrfScore: scores[item.id] 
            }))
            .sort((a, b) => b.rrfScore - a.rrfScore);
    }
}
