import { getLangfuse } from "../lib/agents/observability/langfuse-bridge";
import { searchAgentService } from "../lib/services/search-agent";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

async function runTest() {
    const ts = new Date().toISOString();
    console.log(`🚀 Starting FINAL LIVE TEST at ${ts}...`);
    const lf = getLangfuse();
    
    try {
        console.log("\n1. Testing 'identifyGovernanceGaps'...");
        await searchAgentService.identifyGovernanceGaps({ timestamp: ts }, { version: "3.164.0" });

        console.log("\n2. Testing 'proactiveTagging'...");
        await searchAgentService.proactiveTagging(`LIVE-DEBUG-${ts}`, ["Helix", "Live", "FinalTest"]);

        console.log("\n3. Final Flush...");
        await lf.flushAsync();
        console.log("✅ Flush complete. TRACES SHOULD BE LIVE.");
    } catch (error) {
        console.error("❌ Test failed:", error);
    }
}

runTest();
