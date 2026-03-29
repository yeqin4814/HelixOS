import { NextResponse } from "next/server";
import { ProtocolRepository } from "@/lib/repositories/protocol-repository";

export async function GET() {
    try {
        console.log("[API] GET /api/protocols - Fetching all protocols");
        const protocols = await ProtocolRepository.findAll();
        console.log(`[API] GET /api/protocols - Found ${protocols.length} protocols`);
        return NextResponse.json(protocols);
    } catch (error: any) {
        console.error("[API ERROR] GET /api/protocols:", error.message, error.stack);
        return NextResponse.json({ 
            error: "Internal Server Error", 
            details: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const data = await req.json();
        if (!data.id) {
            return NextResponse.json({ error: "Missing Protocol ID" }, { status: 400 });
        }
        
        await ProtocolRepository.upsert(data);
        return NextResponse.json({ status: "success" });
    } catch (error) {
        console.error("Failed to upsert protocol:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
