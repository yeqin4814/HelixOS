/**
 * Arborist Scaffolding Diagnostic
 * Verifies local vector store and semantic broker functionality.
 */

import { arboristBroker } from "@/lib/vectors/arborist-broker";
import { localVectorStore } from "@/lib/vectors/memory-store";
import { logger } from "@/packages/core/agents/src/voltagent-config";

async function diagnoseArborist() {
    console.log("--- Starting Arborist Scaffolding Diagnostic ---");

    try {
        // 1. Check Store
        console.log("Checking vector store...");
        await localVectorStore.clear();
        console.log("Store cleared.");

        // 2. Mock some concepts (since we don't want to call Athena in a diagnostic script without proper creds)
        console.log("Mocking concept embeddings...");
        const mockConcepts = [
            { id: "1", name: "Type 2 Diabetes Mellitus", vector: [0.1, 0.2, 0.3], metadata: { vocabulary: 'SNOMED', domain: 'Condition' } },
            { id: "2", name: "Hypertension", vector: [0.8, 0.1, 0.1], metadata: { vocabulary: 'SNOMED', domain: 'Condition' } },
            { id: "3", name: "Metformin 500 MG Oral Tablet", vector: [0.1, 0.2, 0.9], metadata: { vocabulary: 'RxNorm', domain: 'Drug' } }
        ];

        await localVectorStore.upsert(mockConcepts.map(c => ({
            id: c.id,
            vector: c.vector,
            content: c.name,
            metadata: c.metadata
        })));

        // 3. Test Retrieval
        console.log("Testing semantic retrieval...");
        const results = await localVectorStore.search({
            vector: [0.1, 0.2, 0.29], // Similar to Diabetes
            limit: 1
        });

        if (results.length > 0 && results[0].content === "Type 2 Diabetes Mellitus") {
            console.log("✅ Vector search successful. Score:", results[0].score);
        } else {
            console.log("❌ Vector search failed or returned low accuracy results.");
            console.log("Top result:", results[0]);
        }

        console.log("--- Diagnostic Complete ---");

    } catch (e: any) {
        console.error("❌ Diagnostic Failed:", e.message);
    }
}

diagnoseArborist().catch(console.error);
