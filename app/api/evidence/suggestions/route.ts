import { NextResponse } from "next/server";
import { generateText } from "ai";
import { reasoningModel, logger } from "@/packages/core/agents/src/voltagent-config";
import { requireRole } from "@/lib/api/route-security";

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const { element, step, draft, stakeholderMode } = await req.json();
        
        const prompt = `
            You are an Agentic UI Suggestion Generator for the Helix OS Evidence Center.
            Context: ${stakeholderMode} mode, designing the ${element} component (Step: ${step}).
            Current Draft: ${JSON.stringify(draft, null, 2)}
            
            Generate 2-3 specific, high-value suggestions to improve this study design.
            The suggestions must be actionable and technically sound (epidemiology/RWE).
            
            Return a JSON array of objects:
            [
              {
                "id": "unique-id",
                "agent": "Protocol Designer" | "Feasibility Analyst" | "Bias Sentinel",
                "title": "Short catchy title",
                "rationale": "Why this suggestion matters",
                "targetField": "studyObjective" | "researchQuestion" | "hypothesis" | "detailA" | "detailB",
                "suggestedText": "The actual text to insert/append"
              }
            ]
        `;

        const { text } = await generateText({
            model: reasoningModel,
            prompt,
        });

        const jsonText = text.includes("```json") 
            ? text.split("```json")[1].split("```")[0].trim()
            : text.includes("```")
                ? text.split("```")[1].split("```")[0].trim()
                : text.trim();
        
        const suggestions = JSON.parse(jsonText);
        
        return NextResponse.json({ suggestions });
    } catch (error) {
        logger.error(`Suggestion generation failed: ${error}`);
        return NextResponse.json({ error: "Failed to generate suggestions" }, { status: 500 });
    }
}
