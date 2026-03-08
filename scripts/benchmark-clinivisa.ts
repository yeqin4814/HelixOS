/**
 * Clinivisa Connectivity & Performance Benchmark (v2)
 */

async function benchmarkModel(modelId: string, iterations = 3) {
    const url = 'https://clinivisa.com/v1/chat/completions';
    const latencies: number[] = [];
    let status = 'Healthy';
    let lastResponse = '';

    console.log(`\nTesting ${modelId} (${iterations} iterations)...`);

    for (let i = 0; i < iterations; i++) {
        const startTime = Date.now();
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ollama'
                },
                body: JSON.stringify({
                    model: modelId,
                    messages: [{ role: 'user', content: 'Say OK' }],
                    max_tokens: 5,
                    stream: false
                })
            });

            const duration = Date.now() - startTime;
            latencies.push(duration);

            if (!response.ok) {
                status = `Error (${response.status})`;
                break;
            }

            const data: any = await response.json();
            lastResponse = data.choices?.[0]?.message?.content?.trim() || 'No Response';
            process.stdout.write(`${duration}ms `);
        } catch (e: any) {
            status = 'Unreachable';
            break;
        }
    }

    const avg = latencies.length > 0 ? latencies.reduce((a, b) => a + b) / latencies.length : 0;
    const min = latencies.length > 0 ? Math.min(...latencies) : 0;

    return {
        modelId,
        status,
        avgLatency: Math.round(avg),
        minLatency: min,
        response: lastResponse
    };
}

async function runBenchmark() {
    console.log("🚀 Starting Multi-Iteration Clinivisa Stability Test...");
    const models = ["qwen3.5:9b", "qwen3.5:35b", "qwen3.5:122b", "qwen3-coder-next:latest"];

    const results = [];
    for (const model of models) {
        results.push(await benchmarkModel(model));
    }

    console.log("\n\n=== Final Report ===");
    console.table(results);
}

runBenchmark();
