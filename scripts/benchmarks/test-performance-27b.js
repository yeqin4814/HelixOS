async function run() {
    console.log("Starting test...");
    const url = 'https://clinivisa.com/v1/chat/completions';
    const startTime = Date.now();
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ollama'
            },
            body: JSON.stringify({
                model: 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M',
                messages: [{ role: 'user', content: 'Describe the future of patient-centric drug development in one paragraph.' }],
                stream: false
            })
        });
        const durationMs = Date.now() - startTime;
        if (!response.ok) {
            console.log(`HTTP Error: ${response.status}`);
            return;
        }
        const data = await response.json();
        const usage = data.usage || {};
        const content = data.choices[0].message.content || "";

        console.log("--- Performance Report ---");
        console.log(`Model: unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M`);
        console.log(`Total Time: ${durationMs}ms`);
        console.log(`Completion Tokens (inc. reasoning): ${usage.completion_tokens}`);
        console.log(`Tokens/sec: ${(usage.completion_tokens / (durationMs / 1000)).toFixed(2)} t/s`);
        console.log("--- Content ---");
        console.log(content);
        console.log("------------------------");
    } catch (e) {
        console.error("Test failed", e);
    }
}
run();
