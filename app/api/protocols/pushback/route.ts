import { NextResponse } from "next/server";
import { ProtocolRepository } from "@/lib/repositories/protocol-repository";

export async function POST(req: Request) {
    try {
        const { protocolId, rationale, gaps } = await req.json();

        if (!protocolId) {
            return NextResponse.json({ error: "Missing protocolId" }, { status: 400 });
        }

        const protocol = await ProtocolRepository.findById(protocolId);
        if (!protocol) {
            return NextResponse.json({ error: "Protocol not found" }, { status: 404 });
        }

        // Update protocol for refinement
        await ProtocolRepository.upsert({
            id: protocolId,
            status: 'refining',
            refinementCount: (protocol.refinement_count || 0) + 1
        });

        // Add a version snapshot or audit log if possible
        // For now, we update the status and increment count
        
        return NextResponse.json({ 
            status: "success", 
            message: "Protocol pushed back for refinement",
            newStatus: 'refining'
        });
    } catch (error) {
        console.error("Failed to push back protocol:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
