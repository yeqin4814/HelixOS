import { generateText } from "ai";
import { defaultModel, provider, providerInfo } from "@/packages/core/agents/src/voltagent-config";

async function testClinivisaConnection() {
    console.log("=== Clinivisa Connectivity Test ===");
    console.log(`Current Provider: ${provider}`);
    console.log(`Endpoint: ${providerInfo.endpoint}`);
    console.log(`Model: ${providerInfo.model}`);

    try {
        console.log("\nSending test prompt to Clinivisa...");
        const { text } = await generateText({
            model: defaultModel,
            messages: [{ role: 'user', content: 'Say "Clinivisa Connection Healthy" if you can hear me.' }],
            maxRetries: 1
        });

        console.log("\nResponse received:");
        console.log(`> ${text}`);

        if (text.includes("Clinivisa Connection Healthy") || text.length > 0) {
            console.log("\n✅ SUCCESS: Connection established.");
        } else {
            console.log("\n⚠️ WARNING: Received empty or unexpected response.");
        }
    } catch (error) {
        console.error("\n❌ FAILED: Could not connect to Clinivisa.");
        console.error(`Error: ${error instanceof Error ? error.message : error}`);
        if (error instanceof Error && error.cause) {
            console.error(`Cause: ${JSON.stringify(error.cause)}`);
        }
    }
}

testClinivisaConnection();
