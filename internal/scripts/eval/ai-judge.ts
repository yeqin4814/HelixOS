import { generateText } from "ai";
import { reasoningModel } from "@/packages/core/agents/src/voltagent-config";

/**
 * AI judge for evaluating LLM outputs.
 * 
 * Typically used in CI/CD pipelines or research notebooks to grade 
 * agent performance without human intervention.
 */

export interface JudgeResult {
    score: number;
    explanation: string;
    critique: string;
}

export async function judgeAgentPerformance(params: {
    task: string;
    output: string;
    groundTruth?: string;
    rubric?: string;
}): Promise<JudgeResult> {
    const { task, output, groundTruth, rubric } = params;
    
    const prompt = `
    ### AI EVALUATION SYSTEM (JUDGE)
    
    You are an expert auditor for an autonomous agentic mesh. 
    Your goal is to grade the performance of an agent turn.
    
    **Evaluation Task:**
    ${task}
    
    **Agent Output:**
    ${output}
    
    ${groundTruth ? `**Expected Reference (Ground Truth):**\n${groundTruth}` : ""}
    
    **Evaluation Rubric:**
    ${rubric || "Grade for Accuracy, Professionalism, and Conciseness."}
    
    ### INSTRUCTIONS:
    1. Reason through the quality of the response in <thought> tags.
    2. Provide a score from 1 (Failure) to 10 (Perfect).
    3. Provide a brief explanation.
    4. Provide actionable critique.
    
    **OUTPUT FORMAT (JSON ONLY):**
    {
        "score": number,
        "explanation": string,
        "critique": string
    }
    `;

    try {
        const { text } = await generateText({
            model: reasoningModel,
            prompt,
        });

        // Parse JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("Judge failed to return valid JSON");
        
        return JSON.parse(jsonMatch[0]) as JudgeResult;
    } catch (error: any) {
        console.error("❌ AI Judge Failed:", error.message);
        return {
            score: 0,
            explanation: "Judgment failed due to internal error.",
            critique: error.message
        };
    }
}

// Example CLI usage (if run directly)
if (require.main === module) {
    (async () => {
        const result = await judgeAgentPerformance({
            task: "Summarize the Langfuse implementation plan.",
            output: "It adds a telemetry bridge to lib/agents/observability and instruments the model config.",
            rubric: "Must mention reasoning capture."
        });
        console.log("Evaluation Result:", JSON.stringify(result, null, 2));
    })();
}
