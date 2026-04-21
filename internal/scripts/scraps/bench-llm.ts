import { generateText } from 'ai';
import {  getModel  } from "@/packages/core/agents/src/voltagent-config";

async function runBenchmark() {
    console.log("🚀 Starting Blackwell sm_121 LLM Performance Benchmark\n");
    console.log("--------------------------------------------------");

    const tiers: ('fast' | 'reasoning')[] = ['fast', 'reasoning'];
    
    for (const tier of tiers) {
        const model = getModel(tier);
        console.log(`\n📊 Testing Tier: ${tier.toUpperCase()}`);
        
        try {
            const start = Date.now();
            const result = await generateText({
                model,
                prompt: "Write a detailed 3-paragraph explanation of how quantum entanglement works.",
                temperature: 0, // Ensure reproducibility
            });
            const duration = (Date.now() - start) / 1000;
            const tokenCount = result.usage.outputTokens ?? 0;
            const tps = duration > 0 ? (tokenCount / duration) : 0;

            console.log(`✅ Success!`);
            console.log(`⏱️  Duration: ${duration.toFixed(2)}s`);
            console.log(`🔢 Tokens: ${tokenCount}`);
            console.log(`⚡ Speed: ${tps.toFixed(2)} tokens/sec`);
            console.log(`📄 Response Preview: ${result.text.substring(0, 100)}...`);
        } catch (error: any) {
            console.error(`❌ Tier ${tier} Failed: ${error.message}`);
        }
        console.log("--------------------------------------------------");
    }
}

runBenchmark().catch(console.error);
