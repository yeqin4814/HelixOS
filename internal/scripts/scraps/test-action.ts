import { config } from 'dotenv';
config({ path: '.env.local' });
import { accessPlatformOrchestrator } from "@/packages/core/agents/src/access/access-orchestrator";

async function run() {
    console.log("Starting...");
    const msg = `Evaluate access request from Jane Doe (Role: Business) for asset Consumer Script Volume (3). Intent: I need this dataset to complete the Q3 analysis for the Oncology division report.`;
    const res = await accessPlatformOrchestrator.generateText(msg);
    console.log("Orchestrator result:");
    console.log(JSON.stringify(res, null, 2));

    const state = res.state;
    const status = state.results.gatekeeper?.status || (state.finalResponse?.includes('APPROVED') ? 'APPROVED' : 'ESCALATED');

    console.log("Derived status:", status);
    console.log("Derived reasoning:", state.results.gatekeeper?.reasoning || [state.finalResponse || "Access evaluation complete."]);
}
run();
