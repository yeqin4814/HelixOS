"use server"

/**
 * Processes a finding discovered by a research scout.
 * Implements threshold-based routing:
 * - Score > 90: Auto-ingested into the notebook.
 * - Score >= 70: Sent to the triage review queue.
 * - Score < 70: Discarded.
 */
export async function processScoutFinding(finding: { id: string; relevance: number }) {
    const score = finding.relevance * 100;
    
    if (score > 90) {
        // In a real implementation, this would call addFindingToNotebook and trigger Wiki updates
        return { 
            action: 'auto_ingested', 
            findingId: finding.id,
            score 
        };
    } else if (score >= 70) {
        return { 
            action: 'triaged', 
            findingId: finding.id,
            score 
        };
    }
    
    return { 
        action: 'discarded', 
        findingId: finding.id,
        score 
    };
}
