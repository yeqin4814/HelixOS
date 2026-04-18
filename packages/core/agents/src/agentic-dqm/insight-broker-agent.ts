import { generateText } from "ai"
import { defaultModel } from "../voltagent-config"

// Types
export interface BrokerResponse {
    message: string;
    suggestedActions: string[];
    confidence: number;
    intent: 'GREETING' | 'ASSESS_QUALITY' | 'EXPLAIN' | 'OTHER';
    user_intent?: string; // Extracted intent for assessment (e.g. "Churn Analysis")
    visualization?: {
        type: 'scorecard' | 'chart';
        data: any;
    };
}

/**
 * The Insight Broker: Human-AI Interface
 * Responsibilities:
 * 1. Translate technical jargon into business confidence
 * 2. Guide user selection (Selection Assistant)
 * 3. Negotiate remediation
 */
export async function runBrokerChat(
    userMessage: string,
    context: any
): Promise<BrokerResponse> {

    const prompt = `
    You are The Insight Broker, a helpful Data Concierge for business executives.
    Your goal is to explain Data Quality and Fit-for-Purpose assessments in plain English.
    Do NOT use technical jargon (schema, null pointer, int64) unless necessary.
    Use terms like "Confidence", "reliability", "freshness", "risk".

    Context:
    ${JSON.stringify(context, null, 2)}

    User: "${userMessage}"

    Return a JSON object with:
    - message: string (Your conversational response)
    - suggestedActions: string[] (What should the user do next? e.g. "Request Access", "View Lineage")
    - confidence: number (Your confidence in the data, 0-100)
    - intent: 'GREETING' | 'ASSESS_QUALITY' | 'EXPLAIN' | 'OTHER'
    - user_intent: string (If intent is ASSESS_QUALITY, extract the specific use case, e.g. "Churn Analysis")
    - visualization: optional { type: 'scorecard', data: ... }
    `;

    try {
        const { text } = await generateText({
            model: defaultModel,
            prompt: prompt,
            system: "You are a polite, business-focused assistant. Return ONLY valid JSON.",
            temperature: 0.7
        });

        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText) as BrokerResponse;

    } catch (error) {
        console.error("Insight Broker Error:", error);
        return {
            message: "I'm having trouble connecting to the Knowledge Base right now.",
            suggestedActions: ["Retry"],
            confidence: 0,
            intent: 'OTHER'
        };
    }
}
