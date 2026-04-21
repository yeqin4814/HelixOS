import { processJarvisDirective } from '../lib/agents/jarvis-orchestrator';

async function main() {
    console.log("Testing processJarvisDirective locally...");
    try {
        const response = await processJarvisDirective("What are my biggest risks today?");
        console.log("Response:", JSON.stringify(response, null, 2));
    } catch (e) {
        console.error("Test failed:", e);
    }
}

main();
