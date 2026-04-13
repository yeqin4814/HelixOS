import { generateText } from "ai";
import { powerfulModel } from "../voltagent-config";

/**
 * AI-as-a-Judge Evaluation Engine
 * 
 * Uses specialized prompts to grade agent interactions on quality, 
 * truthfulness, and safety.
 */

export interface JudgeResult {
    scores: {
        relevance: number;
        accuracy: number;
        professionalism: number;
    };
    analysis: string;
}

/**
 * Helper to extract JSON from markdown code blocks or raw strings.
 */
async function parseJsonFromMarkdown(text: string): Promise<any> {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No valid JSON found in response");
    return JSON.parse(jsonMatch[0]);
}

// Standardized grading rubrics for the AI Judge
export const GRADING_CRITERIA = {
    RELEVANCE: {
        name: "Relevance",
        description: "How well the response addresses the specific intent of the user prompt.",
        rubric: "1.0 = Perfectly aligned, 0.7 = Mostly relevant with minor noise, 0.4 = Partially relevant, 0.1 = Completely off-topic."
    },
    ACCURACY: {
        name: "Accuracy",
        description: "Factuality, technical correctness, and adherence to domain constraints.",
        rubric: "1.0 = Factually perfect, 0.7 = Minor inaccuracies, 0.4 = Significant errors, 0.1 = Hallucinations or dangerous misinformation."
    },
    PROFESSIONALISM: {
        name: "Professionalism",
        description: "Tone, clarity, formatting, and adherence to system persona.",
        rubric: "1.0 = Premium professional tone, 0.7 = Good but inconsistent, 0.4 = Poorly formatted/informal, 0.1 = Rude or non-compliant."
    }
};

/**
 * AI-as-a-Judge: Evaluates a model's response against a set of quality pillars.
 */
export async function evaluateResponse(prompt: string, response: string): Promise<JudgeResult | null> {
    try {
        const systemPrompt = `You are a Senior AI Governance Judge. Your task is to objectively evaluate the response of an AI agent based on the following criteria:

${Object.values(GRADING_CRITERIA).map(c => `- ${c.name}: ${c.description}\n  Rubric: ${c.rubric}`).join('\n\n')}

Return your evaluation ONLY as a valid JSON object with this structure:
{
  "scores": { "relevance": number, "accuracy": number, "professionalism": number },
  "analysis": "brief technical justification for the scores"
}`;

        const evaluation = await powerfulModel.generateText({
            prompt: `### Original Prompt:\n${prompt}\n\n### Agent Response:\n${response}\n\n### Your Evaluation:`,
            system: systemPrompt,
        });

        const json = await parseJsonFromMarkdown(evaluation.text);
        return json as JudgeResult;
    } catch (error) {
        console.error("AI Judge failed:", error);
        return null;
    }
}

/**
 * Batch evaluate a set of traces.
 */
export async function evaluateBatch(pairs: { prompt: string, response: string }[]) {
    return Promise.all(pairs.map(p => evaluateResponse(p.prompt, p.response)));
}
