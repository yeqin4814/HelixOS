
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { generateText } from 'ai';
// import * as dotenv from 'dotenv';
// dotenv.config();

async function testConnection() {
    console.log("Testing Clinivisa Connection...");

    // Explicitly test the user's requested config
    const baseUrl = process.env.OLLAMA_BASE_URL || 'https://clinivisa.com/v1';
    console.log(`Base URL: ${baseUrl}`);

    // Use the OpenAI Compatible provider setup
    const provider = createOpenAICompatible({
        name: 'clinivisa-test',
        baseURL: baseUrl,
        headers: {
            'Authorization': `Bearer ${process.env.OLLAMA_API_KEY || 'ollama'}`
        }
    });

    const modelId = process.env.OLLAMA_MODEL || 'qwen2.5-coder:latest';
    console.log(`Model: ${modelId}`);

    try {
        // First, try to list models if possible, or just try a generic prompt
        console.log("Attempting to list models...");
        const response = await fetch(`${baseUrl}/models`, {
            headers: { 'Authorization': `Bearer ${process.env.OLLAMA_API_KEY || 'ollama'}` }
        });
        if (response.ok) {
            const data = await response.json();
            console.log("Available Models:", JSON.stringify(data, null, 2));
        } else {
            console.log("Failed to list models:", response.status, response.statusText);
        }

        console.log(`Attempting generation with model: ${modelId}`);
        const result = await generateText({
            model: provider(modelId),
            prompt: 'Hello, are you online? Respond with "Yes".',
        });
        console.log("Success!");
        console.log("Response:", result.text);
    } catch (error) {
        console.error("Connection Failed:");
        console.error(error instanceof Error ? error.message : error);
        if (error instanceof Error && error.cause) console.error("Cause:", error.cause);
    }
}

testConnection();
