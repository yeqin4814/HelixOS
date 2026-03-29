import { NextResponse } from "next/server";
import { ProtocolRepository } from "@/lib/repositories/protocol-repository";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const protocol = await ProtocolRepository.findById(id);
        if (!protocol) {
            return NextResponse.json({ error: "Protocol not found" }, { status: 404 });
        }
        return NextResponse.json(protocol);
    } catch (error) {
        console.error("Failed to fetch protocol:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    try {
        const data = await req.json();
        console.log(`[API] PUT /api/protocols/${id} - Upserting protocol`);
        await ProtocolRepository.upsert({ ...data, id: id });
        console.log(`[API] PUT /api/protocols/${id} - Upsert successful`);
        return NextResponse.json({ status: "success" });
    } catch (error: any) {
        console.error(`[API ERROR] PUT /api/protocols/${id}:`, error.message, error.stack);
        return NextResponse.json({ 
            error: "Internal Server Error",
            details: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        await ProtocolRepository.delete(id);
        return NextResponse.json({ status: "success" });
    } catch (error) {
        console.error("Failed to delete protocol:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
