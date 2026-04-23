"use server";

import { generateText } from "ai";
import { reasoningModel, fastModel } from "@/packages/core/agents/src/voltagent-config";
import { runLibrarianGraph } from "@/packages/core/agents/src/discovery/librarian-graph";
import { nexus } from "@/lib/agent/nexus-provider";

export interface SearchPlan {
    topic: string;
    pillar: string;
    queries: {
        engine: 'pubmed' | 'trials' | 'medical_mcp' | 'brainstorm' | 'web';
        query: string;
        intent: string;
    }[];
    expectedInsights: string[];
}

/**
 * Scout Domain: Proposing a Mission
 */
export async function proposeScoutMissionAction(topic: string, pillar: string): Promise<SearchPlan> {
    const prompt = `You are the Scout Architect. 
    The user wants to research: "${topic}" 
    Focus Pillar: ${pillar} (Baseline, Endpoints, Analytics, or Rationale)
    
    Propose a Search Plan including specific queries for:
    1. PubMed (clinical evidence)
    2. ClinicalTrials.gov (active studies)
    3. Medical MCP (deep multi-source data)
    
    Return the plan as JSON matching:
    {
      "topic": string,
      "pillar": string,
      "queries": [{ "engine": "pubmed" | "trials" | "medical_mcp", "query": string, "intent": string }],
      "expectedInsights": string[]
    }`;

    try {
        const { text } = await generateText({
            model: fastModel,
            prompt,
        });

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("Failed to generate plan JSON");
        
        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("Scout propose failed:", error);
        return {
            topic,
            pillar,
            queries: [{ engine: 'medical_mcp', query: topic, intent: 'Broad discovery' }],
            expectedInsights: ['General evidence synthesis']
        };
    }
}

/**
 * Scout Domain: Executing the Mission
 */
export async function executeScoutMissionAction(notebookId: string, plan: SearchPlan) {
    const threadId = `scout-${Date.now().toString(36)}`;
    
    try {
        // 1. Run the Evidence Librarian Graph for deep multi-hop research
        const result = await runLibrarianGraph(plan.topic, threadId);
        
        // 2. Synthesize structured metadata (PICO, Confidence) using reasoning model
        const synthesisPrompt = `Given this clinical evidence synthesis:
        "${result.text}"
        
        Map it to PICO elements and assign a confidence score (0-100) based on source reliability.
        Return JSON: { "pico": { "population": string, "intervention": string, "comparator": string, "outcome": string }, "confidence": number }`;
        
        const { text: metaStr } = await generateText({
            model: reasoningModel,
            prompt: synthesisPrompt,
        });

        const jsonMatch = metaStr.match(/\{[\s\S]*\}/);
        const metadata = jsonMatch ? JSON.parse(jsonMatch[0]) : { pico: {}, confidence: 75 };

        // 3. Persist the Synthesis with rich metadata
        await nexus.callNotebookTool('create_note', {
            notebook_id: notebookId,
            title: `AGENT INSIGHT: ${plan.topic}`,
            content: result.text,
            metadata: {
                status: 'pending',
                source: 'scout-agent',
                pillar: plan.pillar,
                thread_id: threadId,
                confidence: metadata.confidence,
                pico_mapping: metadata.pico,
                analyzed_at: new Date().toISOString()
            }
        });

        return { success: true, threadId };
    } catch (error) {
        console.error("Scout execution failed:", error);
        return { success: false, error: error instanceof Error ? error.message : "Scout failed" };
    }
}

/**
 * Brainstorm Domain: Hypothesis Generation
 */
export async function brainstormHypothesisAction(notebookId: string, topic: string) {
    const prompt = `You are a Senior Clinical Research Scientist.
    Generate a set of 3 innovative, testable clinical hypotheses regarding: "${topic}"
    
    Each hypothesis must include:
    1. Title (Professional, specific)
    2. Mechanism/Rationale (Biologically or clinically plausible)
    3. Testability (What data/cohort is needed)
    4. Potential Impact (RWE value)
    
    Return as JSON: [{ "title": string, "rationale": string, "testability": string, "impact": string }]`;

    try {
        const { text } = await generateText({
            model: reasoningModel,
            prompt,
        });

        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error("Hypothesis generation failed");
        
        const hypotheses = JSON.parse(jsonMatch[0]);

        // Save as a consolidated brain-storming note
        await nexus.callNotebookTool('create_note', {
            notebook_id: notebookId,
            title: `BRAINSTORM: ${topic}`,
            content: hypotheses.map((h: any) => `### ${h.title}\n**Rationale**: ${h.rationale}\n**Testability**: ${h.testability}\n**Impact**: ${h.impact}`).join("\n\n---\n\n"),
            metadata: {
                status: 'pending',
                source: 'brainstorming-agent',
                pillar: 'Rationale',
                confidence: 85,
                analyzed_at: new Date().toISOString()
            }
        });

        return { success: true, hypotheses };
    } catch (error) {
        console.error("Brainstorm failed:", error);
        return { success: false };
    }
}

/**
 * Refine Insight: Launches a deep-dive mission based on an existing note
 */
export async function refineInsightAction(notebookId: string, noteId: string, noteTitle: string) {
    const detailGoal = `Perform a deep-dive refinement and validation of the previous finding: "${noteTitle}". Search for contradictions, supporting secondary endpoints, and specific subgroup effects.`;
    const plan = await proposeScoutMissionAction(detailGoal, "Rationale");
    return await executeScoutMissionAction(notebookId, plan);
}
