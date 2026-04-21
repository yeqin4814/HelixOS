import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

async function test() {
    console.log("Checking Ollama availability...");
    const clinivisa = createOpenAI({
        baseURL: "https://ollama.clinivisa.com/v1",
        apiKey: "ollama",
    });

    try {
        const start = Date.now();
        const { text } = await generateText({
            model: clinivisa("gemma4:latest"),
            prompt: "Hello, are you optimized for Blackwell?",
        });
        console.log(`Response received in ${(Date.now() - start) / 1000}s`);
        console.log(`Text: ${text}`);
    } catch (e) {
        console.error("Failed to connect to Ollama:", e);
    }
}

test();
