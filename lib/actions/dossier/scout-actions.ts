"use server"

import { nexus } from "@/lib/agent/nexus-provider";
import { logger } from "@/packages/core/agents/src/voltagent-config";

export interface ClinicalSignal {
  id: string;
  title: string;
  source: string;
  date: string;
  certainty: 'High' | 'Moderate' | 'Low' | 'Critical';
  pico: {
    population: string;
    intervention: string;
    comparison: string;
    outcome: string;
  };
  abstract: string;
  tags: string[];
}

/**
 * Polls for new clinical signals via the Scout agent on Nexus.
 */
export async function pollClinicalSignals(query: string = "Oncology OR Cardiology"): Promise<{ success: boolean; signals: ClinicalSignal[]; error?: string }> {
  logger.info(`[SCOUT] Polling for clinical signals: ${query}`);
  
  try {
    // In a real scenario, this would call a specialized Scout MCP tool
    // For now, we'll use a combination of medical search and LLM transformation
    const searchResult = await nexus.callMedicalTool('search_pubmed', { query, limit: 5 });
    const articles = JSON.parse(searchResult);

    // If we have articles, we'd ideally map them via an LLM.
    // For this prototype, we'll return the mapped structure if success.
    if (!articles || articles.length === 0) {
      return { success: true, signals: [] };
    }

    // Mock transformation for the prototype
    const signals: ClinicalSignal[] = (articles.findings || []).map((f: any, idx: number) => ({
      id: `signal_${idx}_${Date.now()}`,
      title: f.title || "Clinical Discovery",
      source: "PubMed",
      date: new Date().toISOString().split('T')[0],
      certainty: idx === 0 ? 'High' : 'Moderate',
      pico: {
        population: f.population || "Adult patients with chronic conditions",
        intervention: f.intervention || "Standard of care refinement",
        comparison: "Placebo or active control",
        outcome: f.outcomes || "Improved clinical markers"
      },
      abstract: f.findings || "Detailed clinical analysis pending further synthesis.",
      tags: [f.indication || "Medical", "Phase III"]
    }));

    return { success: true, signals };

  } catch (error: any) {
    logger.error(`[SCOUT ERROR] ${error.message}`);
    return { success: false, signals: [], error: error.message };
  }
}

/**
 * Endorses a signal to the Appraisal Lab.
 */
export async function endorseSignal(signal: ClinicalSignal) {
  logger.info(`[SCOUT] Endorsing signal: ${signal.title}`);
  // Logic to save to Data Room / Appraisal nodes
  return { success: true };
}
