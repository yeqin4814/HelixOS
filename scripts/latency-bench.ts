import { Readable } from 'stream';

/**
 * Helix OS - Clinical Model Latency Benchmark (v3)
 * Measures TTFT, TPS, and Total Latency via Streaming
 */

const BASE_URL = 'https://clinivisa.com/v1/chat/completions';
const API_KEY = 'ollama'; // Default for clinivisa

async function benchmarkModel(modelId: string, prompt: string = "Say OK.") {
    console.log(`\n🚀 Testing ${modelId}...`);
    
    const startTime = Date.now();
    let ttft: number | null = null;
    let totalTokens = 0;
    let fullResponse = "";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout

    try {
        const response = await fetch(BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: modelId,
                messages: [{ role: 'user', content: prompt }],
                stream: true,
                options: {
                    num_ctx: modelId.includes('31b') ? 8192 : 4096,
                    temperature: 0.1
                }
            }),
            signal: controller.signal
        });

        clearTimeout(timeout);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                const trimmed = line.trim();
                if (trimmed === '' || trimmed === 'data: [DONE]') continue;
                
                try {
                    const dataStr = trimmed.startsWith('data: ') ? trimmed.slice(6) : trimmed;
                    const json = JSON.parse(dataStr);
                    const content = json.choices?.[0]?.delta?.content || "";
                    
                    if (content && ttft === null) {
                        ttft = Date.now() - startTime;
                        process.stdout.write(`[TTFT: ${ttft}ms] `);
                    }

                    if (content) {
                        fullResponse += content;
                        totalTokens++;
                        process.stdout.write(".");
                    }
                } catch (e) {
                    // console.warn("Failed to parse chunk:", trimmed);
                }
            }
        }

        const endTime = Date.now();
        const duration = endTime - startTime;
        const tps = totalTokens / (duration / 1000);
        process.stdout.write(" Done.");

        return {
            modelId,
            ttft,
            tps: tps.toFixed(2),
            totalLatency: duration,
            tokens: totalTokens,
            status: 'Pass'
        };

    } catch (error: any) {
        return {
            modelId,
            ttft: null,
            tps: "0.00",
            totalLatency: 0,
            tokens: 0,
            status: `Fail: ${error.message}`
        };
    }
}

async function run() {
    const clinicalModels = ["qwen3.5:9b", "gemma4:31b", "unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M"];
    const results = [];

    for (const model of clinicalModels) {
        const result = await benchmarkModel(model);
        results.push(result);
    }

    console.log("\n\n=== Helix OS Clinical AI Latency Report ===");
    console.table(results);
}

run().catch(console.error);
