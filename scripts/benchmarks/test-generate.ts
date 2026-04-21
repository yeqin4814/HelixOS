import { generateObject, generateText } from 'ai';
import { z } from 'zod';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

const baseUrl = process.env.OLLAMA_BASE_URL || 'https://clinivisa.com/v1';
const modelId = process.env.OLLAMA_MODEL || 'nemotron-cascade-2';

const provider = createOpenAICompatible({
    name: 'clinivisa-test',
    baseURL: baseUrl,
    headers: {
        'Authorization': `Bearer ${process.env.OLLAMA_API_KEY || 'ollama'}`
    }
});

async function main() {
    console.log(`Testing generateObject with model: ${modelId}`);
    try {
        const result = await generateObject({
            model: provider(modelId),
            schema: z.object({
                cards: z.array(z.object({
                    title: z.string(),
                    body: z.string()
                }))
            }),
            prompt: 'Give me 2 ideas for dinner',
        });
        console.log("Success:", JSON.stringify(result.object, null, 2));
    } catch (e) {
        console.error("Error with generateObject:", e);
    }
}

main();
