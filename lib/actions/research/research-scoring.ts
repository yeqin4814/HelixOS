/**
 * (US-004 Hardening)
 */

import { FindingCard } from "@/types/research";

/**
 * Calculates a unified confidence score based on automated research analytics.
 * Extracted from synthesis-actions.ts.
 */
export function calculateFindingConfidence(analytics: {
    confirmations?: number;
    contradictions?: number;
    mentions?: number;
    recency_years?: number;
}) {
    const { confirmations = 0, contradictions = 0, mentions = 1, recency_years = 0 } = analytics;
    
    // Base confidence starts at 0.70
    let confidence = 0.70;

    // Boost for confirmations, penalize for contradictions
    confidence += (confirmations * 0.05);
    confidence -= (contradictions * 0.15);

    // Minor boost for frequent mentions in different sources
    confidence += Math.min(0.15, (mentions - 1) * 0.02);

    // Decay based on age (10% drop per 5 years)
    confidence -= (recency_years * 0.02);

    return Math.max(0.1, Math.min(0.99, confidence));
}

/**
 * Applies retention curve / decay logic to a list of findings.
 * Extracted from notebook-actions.ts.
 */
export function applyRetentionDecay(findings: FindingCard[]): FindingCard[] {
    if (!findings) return [];

    const decayed = findings.map((f: FindingCard) => {
        const ingestedAt = (f.analytics as any)?.ingested_at ? new Date((f.analytics as any).ingested_at) : (f.year ? new Date(f.year, 0) : new Date());
        const ageDays = (Date.now() - ingestedAt.getTime()) / (1000 * 60 * 60 * 24);
        
        // Decay confidence by 2% for every 30 days of inactivity (age)
        const decayPerMonth = 0.02;
        const decayFactor = ageDays / 30 * decayPerMonth;
        const baseConfidence = f.analytics?.confidence || f.relevance || 0.8;
        
        return {
            ...f,
            analytics: {
                ...f.analytics,
                confidence: Math.max(0.1, baseConfidence - decayFactor),
                age_days: Math.floor(ageDays)
            } as any
        } as FindingCard;
    });
    
    // Re-sort by decayed confidence
    return decayed.sort((a: FindingCard, b: FindingCard) => 
        ((b.analytics as any)?.confidence || 0) - ((a.analytics as any)?.confidence || 0)
    );
}

/**
 * Detects if a new finding contradicts or updates an existing finding.
 */
export function detectSupersession(newFinding: FindingCard, existingFindings: FindingCard[]): string | undefined {
    if (!existingFindings || !newFinding) return undefined;
    
    const matchingEntity = existingFindings.find(e => 
        e.entities?.some((ent: string) => newFinding.entities?.includes(ent)) &&
        e.title?.toLowerCase().includes(newFinding.title?.toLowerCase().split(' ')[0])
    );

    if (matchingEntity && (newFinding.year || 0) > (matchingEntity.year || 0)) {
        return matchingEntity.id;
    }
    return undefined;
}

