
import { getModel } from '../lib/agents/voltagent-config';
import { generateText } from 'ai';

async function runBenchmark() {
    const models = [
        { name: 'fast (Gemma 4)', tier: 'fast' as const },
        { name: 'reasoning (Qwen-Blackwell)', tier: 'reasoning' as const }
    ];

    console.log(`\n🚀 Blackwell Inference Benchmark — [${new Date().toISOString()}]\n`);
    console.log('='.repeat(80));

    for (const m of models) {
        console.log(`\nTesting Model: ${m.name}...`);
        const model = getModel(m.tier);
        
        const start = Date.now();
        try {
            const { text, usage } = await generateText({
                model,
                prompt: "Tell me a short, 20-word story about an AI discovery on a Blackwell GPU node.",
                temperature: 0.1
            });
            const durationArr = (Date.now() - start) / 1000;
            // SDK 3.x usage structure: usage.completionTokens
            const tps = usage ? (usage.completionTokens / durationArr) : 0;

            console.log(`  - Status: SUCCESS ✅`);
            console.log(`  - Latency: ${durationArr.toFixed(2)}s`);
            console.log(`  - Tokens/sec: ${tps.toFixed(2)} t/s`);
            console.log(`  - Tokens: ${usage?.promptTokens} in / ${usage?.completionTokens} out`);
            console.log(`  - Output: "${text.trim().substring(0, 50)}..."`);
        } catch (e: any) {
            console.log(`  - Status: FAILED ❌`);
            console.log(`  - Error Message: ${e.message}`);
            // Show more detail for debugging
            if (e.cause) console.log(`  - Cause: ${e.cause}`);
        }
    }
    console.log('\n' + '='.repeat(80) + '\n');
}

runBenchmark().catch(console.error);
