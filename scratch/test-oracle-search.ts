import { oracleSearch } from '../lib/actions/research/discovery-actions';

async function testSearch() {
    console.log("Starting Oracle Search Test...");
    try {
        const result = await oracleSearch({ 
            query: "diabetes",
            mission_id: "helix-weighted" 
        });
        console.log("Search Result Success:", result.success);
        console.log("Total Findings:", result.findings?.length || 0);
        console.log("Metadata:", JSON.stringify(result.metadata, null, 2));
        
        if (result.findings && result.findings.length > 0) {
            console.log("First finding title:", result.findings[0].title);
        }
    } catch (error) {
        console.error("Test failed:", error);
    }
}

testSearch();
