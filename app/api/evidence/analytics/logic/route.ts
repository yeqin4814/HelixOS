import { NextResponse } from "next/server";
import { causalInferenceAgent, doubleProgrammingTool } from "@/packages/core/agents/src/analytics/causal-inference";
import { requireRole } from "@/lib/api/route-security";
import { generateText } from "ai";
import { reasoningModel } from "@/packages/core/agents/src/voltagent-config";

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const { studyId, studyName, method = "iptw" } = await req.json();

        // Use the tool directly for double programming scripts
        if (!doubleProgrammingTool.execute) {
            throw new Error("Tool execution function not found");
        }

        const toolResult = await doubleProgrammingTool.execute({
            method: method as any,
            estimand: "Average Treatment Effect (ATE)",
            covariates: ["age", "gender", "bmi", "comorbidities"]
        }, { toolCallId: "id", messages: [] } as any) as any;

        // Simulate discrepancy analysis with another LLM call
        const { text: discrepancyText } = await generateText({
            model: reasoningModel,
            prompt: `Review these two scripts for a causal study titled "${studyName}". 
            R Script: ${toolResult.primaryScript.code}
            Python Script: ${toolResult.validationScript.code}
            Identify 1-2 potential subtle discrepancies or implementation risks (e.g. library versions, default parameter differences).
            Return as a JSON array of objects with fields: id, severity (low|medium|high), message, suggestion.`
        });

        let discrepancies = [];
        try {
            const cleanedJson = discrepancyText.trim().replace(/^```json\n|```$/g, '');
            discrepancies = JSON.parse(cleanedJson);
        } catch (e) {
            console.error("Failed to parse discrepancies", e);
        }

        return NextResponse.json({
            studyId,
            primary: toolResult.primaryScript,
            validation: toolResult.validationScript,
            discrepancies
        });

    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Logic generation failed" }, { status: 500 });
    }
}
