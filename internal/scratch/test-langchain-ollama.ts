
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

async function test() {
    console.log("Initializing ChatOpenAI...");
    const model = new ChatOpenAI({
        modelName: "qwen3.5-opus:27b",
        temperature: 0.1,
        configuration: {
            baseURL: "https://ollama.clinivisa.com/v1",
            apiKey: "ollama",
        },
    });

    console.log("Invoking model...");
    const start = Date.now();
    try {
        const response = await model.invoke([new HumanMessage("Hello, tell me who you are in 5 words.")]);
        console.log(`Success in ${Date.now() - start}ms:`, response.content);
    } catch (e) {
        console.error("Failed:", e);
    }
}

test();
