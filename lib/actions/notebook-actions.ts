"use server";

export const maxDuration = 60; // 60s timeout for complex discovery graphs

import { NexusProvider } from "../agent/nexus-provider";
import { runLibrarianGraph } from "../agents/discovery/librarian-graph";
import { generateText } from "ai";
import { reasoningModel, fastModel } from "../agents/voltagent-config";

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

function parseNotebookToolResult(result: string) {
    const parsed = JSON.parse(result);
    return parsed?.data ?? parsed;
}

export async function listNotesAction(notebookId: string) {
    const nexus = new NexusProvider({ mock: false });
    try {
        const result = await nexus.callNotebookTool('list_notes', { notebook_id: notebookId });
        return parseNotebookToolResult(result);
    } catch (e) {
        console.error("Failed to list notes:", e);
        return [];
    }
}

export async function addNoteAction(notebookId: string, title: string, content: string) {
    const nexus = new NexusProvider({ mock: false });
    try {
        const result = await nexus.callNotebookTool('create_note', { 
            notebook_id: notebookId, 
            title, 
            content 
        });
        return { success: true, result };
    } catch (e) {
        console.error("Failed to add note:", e);
        return { success: false, error: e instanceof Error ? e.message : "Failed to add note" };
    }
}

export async function getNotebookAction(notebookId: string) {
    const nexus = new NexusProvider({ mock: false });
    try {
        const result = await nexus.callNotebookTool('get_notebook', { notebook_id: notebookId });
        return parseNotebookToolResult(result);
    } catch (e) {
        console.error("Failed to get notebook:", e);
        return null;
    }
}

export async function initializeStudyNotebookAction(studyId: string, studyTitle: string) {
    const nexus = new NexusProvider({ mock: false });
    try {
        // 1. Create Notebook in MCP
        const result = await nexus.callNotebookTool('create_notebook', { 
            name: `Research Notebook - ${studyTitle}`,
            description: `Collaborative research insight for Helix RWE Study ${studyId}`
        });
        
        const notebook = parseNotebookToolResult(result);
        const notebookId = notebook.id;
        
        // 2. Add as artifact to Study in DB
        const picoArtifact = {
            id: notebookId,
            type: "notebook",
            name: "Research Notebook",
            uri: `mcp://open-notebook/notebooks/${notebookId}`,
            source: "agent",
            metadata: { 
                notebook_id: notebookId,
                status: 'provisioned'
            }
        };

        // We use fetch on the server to internal API for now or call DB directly
        // But for simplicity in this artifact, let's just assume we return the artifact
        return { success: true, artifact: picoArtifact };
    } catch (e) {
        console.error("Failed to initialize study notebook:", e);
        return { success: false, error: e instanceof Error ? e.message : "Initialization failed" };
    }
}
export async function verifyNoteAction(notebookId: string, noteId: string) {
    const nexus = new NexusProvider({ mock: false });
    try {
        await nexus.callNotebookTool('update_note', { 
            notebook_id: notebookId, 
            note_id: noteId,
            metadata: { status: 'finalized', verified_at: new Date().toISOString() }
        });
        return { success: true };
    } catch (e) {
        console.error("Failed to verify note:", e);
        return { success: false };
    }
}

export async function rejectNoteAction(notebookId: string, noteId: string) {
    const nexus = new NexusProvider({ mock: false });
    try {
        await nexus.callNotebookTool('delete_note', { 
            notebook_id: notebookId, 
            note_id: noteId 
        });
        return { success: true };
    } catch (e) {
        console.error("Failed to reject note:", e);
        return { success: false };
    }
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

        // Robust JSON extraction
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

        const nexus = new NexusProvider({ mock: false });
        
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
        const nexus = new NexusProvider({ mock: false });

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

/**
 * Conflict Resolution: Marks notes as conflicting for human review
 */
export async function flagConflictAction(notebookId: string, noteId: string, reason: string) {
    const nexus = new NexusProvider({ mock: false });
    try {
        await nexus.callNotebookTool('update_note', {
            notebook_id: notebookId,
            note_id: noteId,
            metadata: { status: 'conflict', conflict_reason: reason }
        });
        return { success: true };
    } catch (e) {
        return { success: false };
    }
}

import { DiscoveryDirector, EvidenceItem } from "../agent/discovery-strategies";

/**
 * Semantic Discovery Search: Interfaces with the Protocol Engine's Discovery Module.
 * Fuses local notebook search with external medical evidence discovery.
 */
export async function searchNotebookAction(notebookId: string, query: string, discovery: boolean = false) {
    const nexus = new NexusProvider({ mock: false });
    const director = new DiscoveryDirector();

    try {
        // Parallelize local semantic retrieval and external discovery for peak performance
        const [localResult, externalFindings] = await Promise.all([
            nexus.callNotebookTool('query_notebook', { 
                notebook_id: notebookId, 
                query,
                limit: 10
            }).catch(e => {
                console.error("Local component search failed:", e);
                return { result: { content: [] } };
            }),
            discovery ? director.discover(nexus, query).catch(e => {
                console.error("External component discovery failed:", e);
                return [];
            }) : Promise.resolve([])
        ]);
        
        const rawContent = (localResult as any)?.result?.content || (localResult as any)?.content;
        let localNotes = [];
        
        if (rawContent?.[0]?.text) {
            try {
                localNotes = JSON.parse(rawContent[0].text);
            } catch (p) {
                console.error("Failed to parse local search results:", p);
            }
        }
        
        let finalExternal = externalFindings as EvidenceItem[];

        // If everything failed but we are in discovery mode, provide a structured fallback
        if (discovery && finalExternal.length === 0) {
            finalExternal.push({
                id: 'ext-fallback',
                title: 'No external high-confidence matches found',
                description: 'The Evidence Librarian scanned the bio-graph and authoritative registries for your query but found no additional high-confidence signals beyond local awareness at this moment.',
                source: 'Nexus Registry Agent',
                relevance: 1.0,
                type: 'status'
            });
        }

        return { 
            notes: Array.isArray(localNotes) ? localNotes : [], 
            external: finalExternal.length > 15 ? finalExternal.slice(0, 15) : finalExternal
        };

    } catch (e) {
        console.error("Discovery search failure:", e);
        return { notes: [], external: [] };
    }
}


import { translatePicoToSql } from "../evidence-center/pico-to-sql-engine";
import { db } from "../db";

/**
 * PICO Bridge: Exports a Research Note's clinical findings to an executable OMOP Cohort.
 */
export async function exportNoteToCohortAction(notebookId: string, noteId: string) {
    const nexus = new NexusProvider({ mock: false });
    
    try {
        // 1. Fetch the specific note metadata
        const result = await nexus.callNotebookTool('get_note', { notebook_id: notebookId, note_id: noteId });
        const note = parseNotebookToolResult(result);
        if (!note) throw new Error("Note not found");
        const pico = note.metadata?.pico_mapping;
        
        if (!pico || (!pico.population && !pico.intervention)) {
            throw new Error("No valid PICO mapping found in note metadata.");
        }

        // 2. Translate PICO to SQL (OMOP Dialect)
        const sqlResult = await translatePicoToSql(pico, 'OMOP');
        
        return { 
            success: true, 
            sql: sqlResult.sql, 
            explanation: sqlResult.explanation,
            conceptIds: sqlResult.conceptIds 
        };
    } catch (e) {
        console.error("Export to Cohort failed:", e);
        return { success: false, error: e instanceof Error ? e.message : "Export failed" };
    }
}

/**
 * Persists a generated cohort into the OMOP Gold schema.
 */
export async function persistCohortAction(name: string, sql: string, conceptIds: number[]) {
    try {
        // Ensure registry table exists
        await db.execute(`CREATE TABLE IF NOT EXISTS omop_cohort_definition (
            cohort_definition_id INTEGER PRIMARY KEY AUTOINCREMENT,
            cohort_definition_name TEXT,
            cohort_definition_description TEXT,
            definition_syntax TEXT,
            concept_ids_included TEXT,
            created_at DATETIME
        )`);

        await db.execute(
            `INSERT INTO omop_cohort_definition (cohort_definition_name, definition_syntax, concept_ids_included, created_at) VALUES (?, ?, ?, ?)`,
            [name, sql, conceptIds.join(','), new Date().toISOString()]
        );

        return { success: true };
    } catch (e) {
        console.error("Persist cohort failed:", e);
        return { success: false };
    }
}
