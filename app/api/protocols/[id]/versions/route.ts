import { NextResponse } from "next/server";
import { ProtocolRepository } from "@/lib/repositories/protocol-repository";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const versions = await ProtocolRepository.findVersions(id);
        return NextResponse.json(versions);
    } catch (error) {
        console.error("Failed to fetch versions:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    try {
        const data = await req.json();
        console.log(`[API] POST /api/protocols/${id}/versions - Creating new version snapshot`);
        await ProtocolRepository.createVersion(data, id);
        console.log(`[API] POST /api/protocols/${id}/versions - Version created successfully`);
        return NextResponse.json({ status: "success" });
    } catch (error: any) {
        console.error(`[API ERROR] POST /api/protocols/${id}/versions:`, error.message, error.stack);
        return NextResponse.json({ 
            error: "Internal Server Error",
            details: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}
