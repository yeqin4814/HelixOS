import { NextResponse } from "next/server";
import { evidencePlatformOrchestrator } from "@/packages/core/agents/src/evidence-orchestrator";
import { requireRole } from "@/lib/api/route-security";

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const { message, context } = await req.json();
        
        // Enhance message with context if provided
        const fullMessage = context 
            ? `${message}\n\nCONTEXT:\n${JSON.stringify(context, null, 2)}`
            : message;

        const response = await evidencePlatformOrchestrator.generateText(fullMessage);
        
        return NextResponse.json(response);
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Orchestration failed" }, { status: 500 });
    }
}
