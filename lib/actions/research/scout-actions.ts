"use server"

import { addFindingToNotebook } from "./native-notebook-actions";
import { FindingCard } from "@/types/research";

/**
 * Processes a finding discovered by a research scout.
 * Implements threshold-based routing for the Foundry (Agent Vault).
 */
export async function processScoutFinding(notebookId: string, finding: Partial<FindingCard> & { relevance: number }) {
    const score = finding.relevance * 100;
    
    // Convert to a proper FindingCard if needed
    const findingCard: FindingCard = {
        id: finding.id || `fnd_${Math.random().toString(36).substring(2, 9)}`,
        title: finding.title || "Foundry Discovery",
        type: finding.type || 'publication',
        source: finding.source || 'Scout Probe',
        year: finding.year || new Date().getFullYear(),
        findings: finding.findings || "Autonomous discovery by agentic mesh.",
        entities: finding.entities || [],
        url: finding.url || '',
        relevance: finding.relevance,
    };

    if (score >= 70) {
        // High relevance items are auto-ingested into the Foundry (Agent Vault)
        const result = await addFindingToNotebook(notebookId, findingCard, 'foundry');
        return { 
            action: 'foundry_ingested', 
            success: result.success,
            findingId: findingCard.id,
            score 
        };
    }
    
    return { 
        action: 'discarded', 
        findingId: findingCard.id,
        score 
    };
}
