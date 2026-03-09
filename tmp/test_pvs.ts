import { dispatchSemanticAction } from "../lib/actions/semantic-actions";

async function testPVS() {
    console.log("--- PVS AGENT VERIFICATION ---");
    try {
        console.log("[TEST] Testing 'Commercial' Payer Archetype...");
        const commercialResult = await dispatchSemanticAction('DerivePayerValueProp', {
            blueprintId: 'bp-002',
            payerSegment: 'Commercial'
        });

        console.log("ID:", commercialResult.id);
        console.log("Archetype:", commercialResult.archetype);
        console.log("Value Prop:", commercialResult.valueProp);
        console.log("ICER:", commercialResult.icer);
        console.log("Rebate Forecast:", commercialResult.rebateForecast);
        console.log("Narrative:", commercialResult.narrative);

        console.log("\n[TEST] Testing 'Single-Payer' Archetype...");
        const singlePayerResult = await dispatchSemanticAction('DerivePayerValueProp', {
            blueprintId: 'bp-002',
            payerSegment: 'Single-Payer'
        });
        console.log("Archetype:", singlePayerResult.archetype);
        console.log("Narrative:", singlePayerResult.narrative);

        if (commercialResult.id && singlePayerResult.archetype === 'Single-Payer') {
            console.log("\n✅ PVS AGENT VERIFIED: Autonomous Value Synthesis Successful.");
        } else {
            console.log("\n❌ PVS AGENT VERIFICATION FAILED: Invalid dossier structure.");
        }
    } catch (error) {
        console.error("\n❌ ERROR DURING PVS VERIFICATION:", error);
    }
}

testPVS();
