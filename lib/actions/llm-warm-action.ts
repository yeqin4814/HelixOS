"use server"

/**
 * Server Action to proxy LLM warming requests.
 * This avoids CORS issues when warming from the browser.
 */
export async function warmModelAction(modelId: string) {
    const DEFAULT_BASE_URL = 'https://clinivisa.com/v1';
    const base = (process.env.OLLAMA_BASE_URL || DEFAULT_BASE_URL).trim();
    const endpoint = base.endsWith('/v1') ? `${base}/chat/completions` : `${base}/v1/chat/completions`;

    const startTime = Date.now();
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ollama'
            },
            body: JSON.stringify({
                model: modelId,
                messages: [{ role: 'user', content: ' ' }],
                max_tokens: 1,
                stream: false,
                keep_alive: "1h"
            })
        });

        const duration = Date.now() - startTime;

        if (!response.ok) {
            console.warn(`[Proxy-Warmer] Failed to warm ${modelId}: ${response.status}`);
            return { success: false, latency: duration };
        }

        console.log(`[Proxy-Warmer] Successfully warmed ${modelId} in ${duration}ms`);
        return { success: true, latency: duration };
    } catch (error) {
        console.error(`[Proxy-Warmer] Fatal error warming ${modelId}:`, error);
        return { success: false, latency: Date.now() - startTime };
    }
}
