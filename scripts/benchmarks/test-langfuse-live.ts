import { getLangfuse } from "../lib/agents/observability/langfuse-bridge";
import { searchAgentService } from "../lib/services/search-agent";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables from .env.local
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

async function runTest() {
    console.log("🚀 Starting Langfuse LIVE Integration Test...");
    const lf = getLangfuse();
    
    try {
        console.log("\n1. Testing 'identifyGovernanceGaps'...");
        const gaps = await searchAgentService.identifyGovernanceGaps({}, {});
        console.log(`✅ Found ${gaps.length} gaps. Trace sent.`);

        console.log("\n2. Testing 'proactiveTagging' (High-Fidelity Reasoning Capture)...");
        const tagResult = await searchAgentService.proactiveTagging("GAP-LIVE-001", ["Governance", "Observability", "Testing"]);
        console.log(`✅ Tagging result: ${tagResult.success}. reasoning: "${tagResult.reasoning}"`);

        console.log("\n3. Flushing traces to Langfuse...");
        await lf.flushAsync();
        console.log("✅ Flush complete.");

        console.log("\n✨ LIVE integration test complete! Please check your dashboard at https://langfuse.clinivisa.com");
    } catch (error) {
        console.error("❌ Test failed:", error);
    }
}

runTest();
