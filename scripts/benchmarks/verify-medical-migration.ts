import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    console.log("🧪 Testing Medical MCP Connector (ClinicalTrials.gov tools)...");
    
    // Use dynamic import to ensure env is loaded
    const medicalMcp = await import('../lib/agents/tools/medical-mcp');
    
    try {
        console.log("\n1. Testing searchClinicalTrials...");
        if (!medicalMcp.searchClinicalTrials?.execute) throw new Error("searchClinicalTrials tool/execute is undefined");
        const searchResult = await medicalMcp.searchClinicalTrials.execute({ 
            query: "Phase 3 GLP-1 obesity", 
            limit: 3 
        });
        console.log("Search Result Success!");
        console.log(JSON.stringify(searchResult, null, 2).substring(0, 500) + "...");

        console.log("\n2. Testing getClinicalTrialDetails (NCT04505722)...");
        if (!medicalMcp.getClinicalTrialDetails?.execute) throw new Error("getClinicalTrialDetails tool/execute is undefined");
        const detailResult = await medicalMcp.getClinicalTrialDetails.execute({ 
            nctId: "NCT04505722" 
        });
        console.log("Detail Result Success!");
        console.log(JSON.stringify(detailResult, null, 2).substring(0, 500) + "...");

    } catch (error) {
        console.error("❌ Test failed:", error);
        process.exit(1);
    }
}

main();
