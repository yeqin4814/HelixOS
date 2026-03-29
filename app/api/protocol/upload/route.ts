import { NextRequest, NextResponse } from "next/server";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

export async function POST(req: NextRequest) {
    console.log("[Protocol Upload API] Starting hybrid extraction (Remote Docling + Local Fallback)...");
    let tempFilePath: string | null = null;
    
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const buffer = await file.arrayBuffer();
        let text: string | null = null;
        let method = "unknown";

        // 1. Try Remote Docling (Fastest/Best)
        const doclingUrl = process.env.DOCLING_API_URL || "https://clinivisa.com/extract/v1/extract";
        console.log(`[Protocol Upload API] Attempting remote extraction at ${doclingUrl}...`);
        
        try {
            const remoteFormData = new FormData();
            remoteFormData.append("file", file);
            
            const remoteResponse = await fetch(doclingUrl, {
                method: "POST",
                body: remoteFormData,
                headers: {
                    // Include any required keys here if needed
                    "Authorization": "Bearer ollama" 
                }
            });

            if (remoteResponse.ok) {
                const result = await remoteResponse.json();
                text = result.content;
                method = "docling_remote";
                console.log("[Protocol Upload API] Remote Docling extraction successful.");
            } else {
                console.warn(`[Protocol Upload API] Remote Docling failed (${remoteResponse.status}). Falling back to local bridge.`);
            }
        } catch (remoteError: any) {
            console.warn("[Protocol Upload API] Remote connection error. Falling back to local bridge:", remoteError.message);
        }

        // 2. Fallback to Local Python Bridge if Remote failed
        if (!text) {
            tempFilePath = path.join(os.tmpdir(), `protocol-${Date.now()}-${file.name}`);
            fs.writeFileSync(tempFilePath, Buffer.from(buffer));
            const scriptPath = path.join(process.cwd(), "scripts", "extract_protocol.py");
            
            try {
                const result = execSync(`python3 "${scriptPath}" "${tempFilePath}"`, { encoding: "utf8" });
                const pythonOutput = JSON.parse(result);
                text = pythonOutput.content;
                method = pythonOutput.method;
                console.log(`[Protocol Upload API] Local Python fallback extraction successful (${method}).`);
            } catch (pyError: any) {
                console.error("[Protocol Upload API] Local Python failed:", pyError.message);
                throw new Error("All extraction methods failed - please check server/python state.");
            }
        }

        if (!text) throw new Error("Could not extract text from document.");

        // 3. Save File to Persistent Storage (Phase 4)
        const { fileProvider } = await import("@/lib/storage/file-provider");
        const protocolId = crypto.randomUUID(); // Temporary ID for storage bucket
        const filePath = await fileProvider.saveFile(protocolId, file.name, Buffer.from(buffer));

        // 4. Agentic Protocol Orchestration (LangGraph)
        const { ProtocolOrchestrator } = await import("@/lib/agents/protocol-engine/orchestrator");
        const orchestrator = new ProtocolOrchestrator();
        
        console.log(`[Protocol Upload API] Starting agentic orchestration...`);
        const { state, tasks, status } = await orchestrator.process({
          draft: text,
          threadId: `thread_${Date.now()}`
        });

        return NextResponse.json({
            id: protocolId,
            title: state.title || file.name.replace('.docx', '').replace('.pdf', ''),
            description: state.description || "Agentic protocol engine is refining this draft.",
            pico: state.pico,
            tasks,
            status,
            methodsLog: state.methodsLog,
            qualityScore: state.qualityScore,
            refinementCount: state.refinementCount,
            extraction_method: method,
            raw_preview: text.substring(0, 500),
            source_file_path: filePath
        });


    } catch (error: any) {
        console.error("[Protocol Upload API] Critical Error:", error);
        return NextResponse.json({ 
            error: error.message || "Failed to process protocol document",
            details: error.stack 
        }, { status: 500 });
    }
 finally {
        if (tempFilePath && fs.existsSync(tempFilePath)) {
            try { fs.unlinkSync(tempFilePath); } catch (e) {}
        }
    }
}
