import { AthenaAdapter } from '../lib/adapters/athena';

async function testAccuracy() {
    const adapter = new AthenaAdapter();
    const creds = { baseUrl: "https://athena.clinivisa.com" };

    console.log("Searching for 'Aspirin'...");
    const results = await adapter.search(creds, "Aspirin");

    console.log("\nTop 10 Results:");
    results.slice(0, 10).forEach((r, i) => {
        console.log(`${i + 1}. [${r.metadata.vocabulary}] ${r.name} (${r.metadata.standardConcept})`);
    });

    const firstMatch = results[0];
    if (firstMatch && firstMatch.name.toLowerCase() === "aspirin") {
        console.log("\n✅ SUCCESS: Exact match 'aspirin' is at the top!");
    } else {
        console.log("\n❌ FAILURE: Exact match is NOT at the top.");
    }

    console.log("\nSearching for 'Type 2 Diabetes'...");
    const results2 = await adapter.search(creds, "Type 2 Diabetes");
    console.log("\nTop 5 Results:");
    results2.slice(0, 5).forEach((r, i) => {
        console.log(`${i + 1}. [${r.metadata.vocabulary}] ${r.name} (${r.metadata.standardConcept})`);
    });
}

testAccuracy().catch(console.error);
