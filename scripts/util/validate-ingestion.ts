import { runAgenticDQM } from "../lib/agents/agentic-dqm/agentic-dqm-agent";
import { AgenticDQMRequest } from "../lib/agents/agentic-dqm/types";

async function validateIngestion() {
    console.log("🚀 Starting Ingestion Pipeline Validation...");
    console.log("------------------------------------------");

    const mockRequest: AgenticDQMRequest = {
        type: 'INGESTION',
        payload: {
            metadata: {
                tableName: 'PATIENT_CORE_TEST',
                rowCount: 1000000,
                columns: ['PATIENT_ID', 'GENDER', 'BIRTH_DATE', 'ZIP_CODE'],
                sampleData: [
                    { PATIENT_ID: 'P-123', GENDER: 'M', BIRTH_DATE: '1980-05-12', ZIP_CODE: '10001' },
                    { PATIENT_ID: 'P-456', GENDER: 'F', BIRTH_DATE: '1992-11-20', ZIP_CODE: '90210' }
                ]
            }
        }
    };

    const startTime = Date.now();

    try {
        const response = await runAgenticDQM(mockRequest);
        const duration = Date.now() - startTime;

        console.log("✅ Pipeline Response Received!");
        console.log(`⏱️ Duration: ${duration}ms`);
        console.log("📦 Response Payload:", JSON.stringify(response, null, 2));

        if (response.agent === 'Sentinel' && response.result.sentinel && response.result.semantic) {
            console.log("\n✨ VALIDATION SUCCESS: Parallel flow produced combined insight payload.");
        } else {
             console.error("\n❌ VALIDATION FAILED: Incomplete payload structure.");
             process.exit(1);
        }

    } catch (error) {
        console.error("❌ Pipeline Execution Error:", error);
        process.exit(1);
    }
}

validateIngestion();
