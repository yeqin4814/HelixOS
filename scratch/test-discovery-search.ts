import { orchestrateDiscoverySearch } from '../lib/actions/research/discover-agent-actions';

async function testDiscoverySearch() {
    console.log("Starting orchestrateDiscoverySearch Test...");
    try {
        const result = await orchestrateDiscoverySearch("diabetes RCT in adults");
        console.log("Total Results:", result.totalResults);
        console.log("PubMed Count:", result.pubmed.length);
        console.log("ClinicalTrials Count:", result.clinicalTrials.length);
        console.log("Cochrane Count:", result.cochrane.length);
        
        if (result.pubmed.length > 0) {
            console.log("First PubMed title:", result.pubmed[0].title);
        }
    } catch (error) {
        console.error("Test failed:", error);
    }
}

testDiscoverySearch();
