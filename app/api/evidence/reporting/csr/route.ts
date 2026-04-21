import { NextResponse } from "next/server";
import { regulatoryDraftingTool } from "@/packages/core/agents/src/reporting/regulatory-agent";
import { requireRole } from "@/lib/api/route-security";
import { generateText } from "ai";
import { reasoningModel } from "@/packages/core/agents/src/voltagent-config";

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const { studyId, studyTitle, analysisSummary } = await req.json();

        // 1. Generate sections using the tool
        if (!regulatoryDraftingTool.execute) {
            throw new Error("Drafting tool execution function not found");
        }

        const sectionNames = [
            "1. Study Objective & Rationale",
            "2. Methodology (TTE Framework)",
            "3. Results & Statistical Analysis",
            "4. Discussion & Regulatory Compliance"
        ];

        const toolResult = await regulatoryDraftingTool.execute({
            sections: sectionNames,
            analysisSummary,
            studyTitle
        }, { toolCallId: "id", messages: [] } as any) as any;

        // 2. Generate abstract and compliance score with another LLM call
        const { text: metaText } = await generateText({
            model: reasoningModel,
            prompt: `Based on these CSR sections for the study "${studyTitle}":
            ${JSON.stringify(toolResult.draftedSections)}
            
            Generate:
            1. A 3-sentence scientific abstract.
            2. A compliance score (0-100) based on perceived adherence to STROBE standards.
            Return as JSON: { "abstract": "...", "complianceScore": 85 }`
        });

        let meta = { abstract: "", complianceScore: 0 };
        try {
            meta = JSON.parse(metaText.trim().replace(/^```json\n|```$/g, ''));
        } catch (e) {
            console.error("Meta parse failed", e);
        }

        return NextResponse.json({
            studyId,
            studyTitle,
            abstract: meta.abstract,
            sections: toolResult.draftedSections.map((s: any, i: number) => ({
                id: `S${i+1}`,
                title: s.section,
                content: s.content,
                status: "draft",
                citations: [s.alignment]
            })),
            complianceScore: meta.complianceScore,
            digitalSignature: "HE-AGENT-CERT-2026"
        });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "CSR generation failed" }, { status: 500 });
    }
}
