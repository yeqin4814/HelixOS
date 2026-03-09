import { dispatchSemanticAction } from "../lib/actions/semantic-actions";

async function testCTE() {
    console.log("--- CTE RUNTIME VERIFICATION ---");
    try {
        const result = await dispatchSemanticAction('EmulateTargetTrial', {
            blueprintId: 'bp-001',
            sourceId: 'synthea_patients'
        });

        console.log("Status:", result.status);
        console.log("Initial Cohort (n_initial):", result.n_initial);
        console.log("Final Cohort (n_final):", result.n_final);
        console.log("Attrition Forecast:", result.attritionForecast);
        console.log("KM Points (Top 5):", result.km_data?.slice(0, 5));

        if (result.status === 'Complete' && result.n_final > 0) {
            console.log("✅ CTE RUNTIME VERIFIED: Functional SQL Emulation Successful.");
        } else {
            console.log("❌ CTE RUNTIME VERIFICATION FAILED: Empty or invalid results.");
        }
    } catch (error) {
        console.error("❌ ERROR DURING VERIFICATION:", error);
    }
}

testCTE();
