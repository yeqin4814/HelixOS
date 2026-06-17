import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { requireAuthenticated } from "@/lib/api/route-security";
import { resolveWorkspaceIdFromAuthUser } from "@/lib/api/workspace-resolution";

const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx", ".doc", ".txt"]);

function getValidatedExtension(filename: string): string | null {
    const ext = path.extname(filename).toLowerCase();
    return ALLOWED_EXTENSIONS.has(ext) ? ext : null;
}

function runPythonExtractor(scriptPath: string, filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const proc = spawn("python3", [scriptPath, filePath]);
        let stdout = "";
        let stderr = "";

        const timeout = setTimeout(() => {
            proc.kill();
            reject(new Error("Python extraction timed out after 30s"));
        }, 30_000);

        proc.stdout.on("data", (data: Buffer) => { stdout += data.toString(); });
        proc.stderr.on("data", (data: Buffer) => { stderr += data.toString(); });

        proc.on("close", (code: number) => {
            clearTimeout(timeout);
            if (code === 0) {
                resolve(stdout);
            } else {
                reject(new Error(`Python extraction failed (exit ${code}): ${stderr}`));
            }
        });
    });
}

export async function POST(req: NextRequest) {
    console.log("[Protocol Upload API] Starting hybrid extraction (Remote Docling + Local Fallback)...");
    let tempFilePath: string | null = null;
    
    try {
        // Auth check
        const authResult = await requireAuthenticated(req);
        if ("response" in authResult) return authResult.response;

        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        // Validate file extension
        const ext = getValidatedExtension(file.name);
        if (!ext) {
            return NextResponse.json(
                { error: `Invalid file extension. Allowed: ${[...ALLOWED_EXTENSIONS].join(", ")}` },
                { status: 400 }
            );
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
            // Use random filename to prevent path injection
            const safeFilename = `protocol-${crypto.randomUUID()}${ext}`;
            tempFilePath = path.join(os.tmpdir(), safeFilename);
            fs.writeFileSync(tempFilePath, Buffer.from(buffer));
            const scriptPath = path.join(process.cwd(), "scripts", "extract_protocol.py");
            
            try {
                const result = await runPythonExtractor(scriptPath, tempFilePath);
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
        const protocolId = crypto.randomUUID();
        const filePath = await fileProvider.saveFile(protocolId, file.name, Buffer.from(buffer));

        // 4. Agentic Protocol Orchestration (LangGraph)
        const { ProtocolOrchestrator } = await import("@/packages/core/agents/src/protocol-engine/orchestrator");
        const orchestrator = new ProtocolOrchestrator();
        
        console.log(`[Protocol Upload API] Starting agentic orchestration...`);
        const { state, tasks, status } = await orchestrator.process({
          draft: text,
          threadId: `thread_${Date.now()}`
        });

        const { buildCohortIntentPayload, upsertCohortIntentArtifact } = await import(
            "@/lib/server/cohort-library-intent"
        );
        const workspaceId = resolveWorkspaceIdFromAuthUser(authResult.user || {});
        const cohortIntentPayload = buildCohortIntentPayload({
            protocolId,
            protocolTitle: state.title || file.name,
            description: state.description,
            pico: state.pico || null,
            tasks,
            extractionMethod: method,
            sourceFileName: file.name,
            sourcePreview: text,
        });
        const cohortIntentArtifact = await upsertCohortIntentArtifact({
            workspaceId,
            protocolId,
            title: cohortIntentPayload.title,
            payload: cohortIntentPayload,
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
            source_file_path: filePath,
            cohortIntentArtifact,
            cohort_intent: {
                id: cohortIntentArtifact.id,
                version: cohortIntentArtifact.version,
                updatedAt: cohortIntentArtifact.updatedAt,
                payload: cohortIntentPayload,
            },
        });


    } catch (error: any) {
        console.error("[Protocol Upload API] Critical Error:", error);
        return NextResponse.json({ 
            error: error.message || "Failed to process protocol document",
        }, { status: 500 });
    }
 finally {
        if (tempFilePath && fs.existsSync(tempFilePath)) {
            try { fs.unlinkSync(tempFilePath); } catch (e) {}
        }
    }
}
