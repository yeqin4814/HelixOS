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

function runPythonExtractor(scriptPath: string, args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
        const proc = spawn("python3", [scriptPath, ...args]);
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

function resolveRemotePaddleBaseUrl(raw: string): string {
    const normalized = raw.trim().replace(/\/$/, "");
    if (normalized.endsWith("/extract/v1/extract")) {
        return normalized.slice(0, -"/extract/v1/extract".length);
    }
    return normalized;
}

async function runRemotePaddleExtraction(baseUrl: string, file: File): Promise<Record<string, unknown>> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch(`${baseUrl}/extract/v1/extract`, {
        method: "POST",
        body: formData,
    });
    if (!response.ok) {
        throw new Error(`Remote Paddle extract failed (${response.status})`);
    }
    return response.json();
}

async function runRemotePaddleClassification(baseUrl: string, file: File, query: string): Promise<Record<string, unknown>> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("query", query);
    const response = await fetch(`${baseUrl}/extract/v1/classify`, {
        method: "POST",
        body: formData,
    });
    if (!response.ok) {
        throw new Error(`Remote Paddle classify failed (${response.status})`);
    }
    return response.json();
}

type SectionClassification = {
    method: string;
    confidence?: number;
    found?: boolean;
    start_page?: number;
    end_page?: number;
    reasoning?: string;
    processing_time_ms?: number;
};

function toSectionClassification(value: Record<string, unknown> | null): SectionClassification | undefined {
    if (!value) return undefined;
    const method = value.method;
    if (typeof method !== "string" || method.trim().length === 0) return undefined;

    const normalized: SectionClassification = { method };
    if (typeof value.confidence === "number") normalized.confidence = value.confidence;
    if (typeof value.found === "boolean") normalized.found = value.found;
    if (typeof value.start_page === "number") normalized.start_page = value.start_page;
    if (typeof value.end_page === "number") normalized.end_page = value.end_page;
    if (typeof value.reasoning === "string") normalized.reasoning = value.reasoning;
    if (typeof value.processing_time_ms === "number") {
        normalized.processing_time_ms = value.processing_time_ms;
    }
    return normalized;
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
        let sectionClassification: Record<string, unknown> | null = null;
        const remotePaddleBaseUrl = process.env.PADDLEOCR_API_URL
            ? resolveRemotePaddleBaseUrl(process.env.PADDLEOCR_API_URL)
            : null;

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
            if (remotePaddleBaseUrl && ext === ".pdf") {
                try {
                    const remotePaddleResult = await runRemotePaddleExtraction(remotePaddleBaseUrl, file);
                    text = (remotePaddleResult.content || remotePaddleResult.text) as string | undefined || null;
                    method = (remotePaddleResult.method as string) || "paddleocr_remote";
                    if (!text || text.trim().length === 0) {
                        throw new Error("Remote Paddle extractor returned empty text output");
                    }
                    console.log(`[Protocol Upload API] Remote Paddle extraction successful (${method}).`);
                } catch (remotePaddleError: any) {
                    console.warn(
                        "[Protocol Upload API] Remote Paddle extraction failed. Falling back to local bridge:",
                        remotePaddleError.message
                    );
                }
            }

            if (text) {
                // Remote paddle succeeded; skip local fallback.
            } else {
            // Use random filename to prevent path injection
            const safeFilename = `protocol-${crypto.randomUUID()}${ext}`;
            tempFilePath = path.join(os.tmpdir(), safeFilename);
            fs.writeFileSync(tempFilePath, Buffer.from(buffer));
            const paddleFallbackEnabled = process.env.PADDLEOCR_PROTOCOL_FALLBACK_ENABLED === "true";
            const legacyScriptPath = path.join(process.cwd(), "scripts", "extract_protocol.py");
            const legacyScriptExists = fs.existsSync(legacyScriptPath);
            const usePaddleFallback = ext === ".pdf" && (paddleFallbackEnabled || !legacyScriptExists);
            const scriptPath = usePaddleFallback
                ? path.join(process.cwd(), "scripts", "extract_vision.py")
                : legacyScriptPath;
            const scriptArgs = usePaddleFallback
                ? [tempFilePath, "--mode", "ocr"]
                : [tempFilePath];
            
            try {
                const result = await runPythonExtractor(scriptPath, scriptArgs);
                const pythonOutput = JSON.parse(result);
                text = pythonOutput.content || pythonOutput.text;
                method = pythonOutput.method || (usePaddleFallback ? "paddleocr_local" : "python_local");
                if (!text || text.trim().length === 0) {
                    throw new Error("Python extractor returned empty text output");
                }
                console.log(`[Protocol Upload API] Local Python fallback extraction successful (${method}).`);
            } catch (pyError: any) {
                console.error("[Protocol Upload API] Local Python failed:", pyError.message);
                throw new Error("All extraction methods failed - please check server/python state.");
            }
            }
        }

        if (!text) throw new Error("Could not extract text from document.");

        // 2b. Optional section classification (non-blocking)
        const classifyEnabled = process.env.PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED === "true";
        if (classifyEnabled && ext === ".pdf") {
            const classificationQuery = "Inclusion Criteria";
            if (remotePaddleBaseUrl) {
                try {
                    const remoteClassifyOutput = await runRemotePaddleClassification(
                        remotePaddleBaseUrl,
                        file,
                        classificationQuery
                    );
                    sectionClassification = remoteClassifyOutput;
                    console.log("[Protocol Upload API] Optional remote section classification completed.");
                } catch (classificationError: any) {
                    console.warn(
                        "[Protocol Upload API] Remote section classification failed (continuing):",
                        classificationError.message
                    );
                }
            } else if (tempFilePath) {
                const classifyScriptPath = path.join(process.cwd(), "scripts", "extract_vision.py");
                try {
                    const classifyResult = await runPythonExtractor(classifyScriptPath, [
                        tempFilePath,
                        "--mode",
                        "classify",
                        "--query",
                        classificationQuery,
                    ]);
                    const classifyOutput = JSON.parse(classifyResult);
                    sectionClassification = classifyOutput;
                    console.log("[Protocol Upload API] Optional section classification completed.");
                } catch (classificationError: any) {
                    console.warn(
                        "[Protocol Upload API] Section classification failed (continuing):",
                        classificationError.message
                    );
                }
            }
        }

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
            sectionClassification: toSectionClassification(sectionClassification),
        });
        const cohortIntentArtifact = await upsertCohortIntentArtifact({
            workspaceId,
            protocolId,
            title: cohortIntentPayload.title,
            payload: cohortIntentPayload,
        });

        try {
            const { recordProtocolUploadMemoryDecision } = await import("@/lib/server/protocol-upload-memory");
            await recordProtocolUploadMemoryDecision({
                tenantId: workspaceId,
                protocolId,
                protocolTitle: cohortIntentPayload.title,
                decisionText: state.description || "Protocol upload processed",
                extractionMethod: method,
                agent: "protocol-upload-route",
                sessionId: `protocol-upload-${protocolId}`,
            });
        } catch (memoryError: any) {
            console.warn("[Protocol Upload API] Memory gateway write failed (continuing):", memoryError?.message || memoryError);
        }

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
            section_classification: sectionClassification,
            full_source_preview: cohortIntentPayload.provenance?.sourcePreview || text,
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
