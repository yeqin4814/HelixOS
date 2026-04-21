import { marketplaceAgent } from '../lib/agents/marketplace/marketplace-orchestrator';

async function testMarketplace() {
    console.log("=== Testing Marketplace Agentic Flow (Discovery) ===");
    const r1 = await marketplaceAgent.generateText("Find me oncology datasets");
    console.log("Response 1:", r1.text);
    console.log("Tool Results:", JSON.stringify(r1.state.toolResults, null, 2));

    console.log("\n=== Testing Marketplace Agentic Flow (Builder) ===");
    const r2 = await marketplaceAgent.generateText("Build a new data product called 'Advanced Breast Cancer Registry' using the Oncology EHR v3 and Genomics Biobank assets. Set it as Platinum tier for Precision Medicine use cases.");
    console.log("Response 2:", r2.text);
    console.log("Tool Results:", JSON.stringify(r2.state.toolResults, null, 2));
}

testMarketplace().catch(console.error);
