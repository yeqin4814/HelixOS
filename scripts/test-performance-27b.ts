async function run() {
    const url = process.env.MODEL_URL || 'http://localhost:8000/v1/chat/completions';
    const model = process.env.MODEL_ID || 'nvidia/Gemma-4-31B-IT-NVFP4';
    const startTime = Date.now();
    try {
        console.log(`🚀 Starting Benchmark for ${model} at ${new Date().toISOString()}...`);
        console.log(`📍 Endpoint: ${url}`);
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.API_KEY || 'vllm-secret'}`
            },
            body: JSON.stringify({
                model: model,
                messages: [{ role: 'user', content: 'Describe the future of patient-centric drug development in one paragraph.' }],
                stream: false,
                max_tokens: 512
            })
        });
        
        const durationMs = Date.now() - startTime;
        if (!response.ok) {
            const errorText = await response.text();
            console.log(`❌ HTTP Error: ${response.status} - ${errorText}`);
            return;
        }
        const data: any = await response.json();
        const usage = data.usage || {};
        const content = data.choices?.[0]?.message?.content || "";
        
        // vLLM / OpenAI standard throughput
        const completionTokens = usage.completion_tokens || 0;
        const promptTokens = usage.prompt_tokens || 0;
        const throughput = completionTokens / (durationMs / 1000);
        
        console.log("\n--- ⚡ Performance Report (Grace-Blackwell GB200) ---");
        console.log(`Model:         ${model}`);
        console.log(`Total Time:    ${(durationMs / 1000).toFixed(2)}s`);
        console.log(`Tokens:        ${completionTokens} (Comp) / ${promptTokens} (Prompt)`);
        console.log(`Throughput:    ${throughput.toFixed(2)} tokens/sec`);
        
        if (completionTokens > 0) {
            console.log(`Efficiency:    ${(durationMs / completionTokens).toFixed(2)} ms/token`);
        }
        
        console.log("\n--- 📝 Content Preview ---");
        console.log(content.substring(0, 200) + "...");
        console.log("--------------------------------------------------------\n");
    } catch (e) {
        console.error("❌ Test failed:", e);
    }
}
run();
