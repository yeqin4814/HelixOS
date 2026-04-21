import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

async function test() {
    const isNative = process.env.BLACKWELL_NATIVE_ENABLED === 'true';
    const baseURL = isNative 
        ? (process.env.BLACKWELL_BASE_URL || "http://100.102.193.58:8080/v1")
        : (process.env.OLLAMA_BASE_URL || "https://ollama.clinivisa.com/v1");
    
    const providerName = isNative ? "Blackwell Native (sm_121)" : "Ollama Proxy";
    const modelId = isNative ? "gemma-4-31b" : "gemma-4:latest";

    console.log(`Measuring Throughput on ${providerName}...`);
    console.log(`Endpoint: ${baseURL}`);

    const provider = createOpenAI({
        baseURL,
        apiKey: isNative ? "sk-blackwell-native" : "ollama",
    });

    try {
        const start = Date.now();
        const { text, usage } = await generateText({
            model: provider(modelId),
            prompt: "Write a 500 word technical deep dive into Blackwell Tensor Cores and FP4 quantization benefits.",
        });
        const duration = (Date.now() - start) / 1000;
        const tokens = usage?.outputTokens || 0;
        console.log(`Response received in ${duration.toFixed(2)}s`);
        console.log(`Tokens: ${tokens}`);
        if (tokens > 0) {
            console.log(`Throughput: ${(tokens / duration).toFixed(2)} tokens/s`);
        } else {
            console.log("No tokens generated or usage data missing.");
        }
        console.log("\nSample Output (First 100 chars):");
        console.log(text.substring(0, 100) + "...");
    } catch (e) {
        console.error("Benchmark Failed:", e);
    }
}

test();
