import { randomUUID } from "node:crypto";

type ParseCodeListInput = {
    content: string;
    fileName?: string;
};

export type ParsedCodeList = {
    codes: string[];
    diagnostics: string[];
};

async function getDb() {
    const mod = await import("@/lib/db");
    return mod.db;
}

function normalizeCode(code: string): string {
    return code
        .trim()
        .replace(/^['\"]+|['\"]+$/g, "")
        .replace(/\s+/g, " ")
        .toUpperCase();
}

function inferFormat(fileName?: string): "csv" | "json" | "txt" {
    const lowered = (fileName || "").toLowerCase();
    if (lowered.endsWith(".json")) return "json";
    if (lowered.endsWith(".csv")) return "csv";
    return "txt";
}

export function parseCodeListContent(input: ParseCodeListInput): ParsedCodeList {
    const diagnostics: string[] = [];
    const format = inferFormat(input.fileName);
    const content = input.content || "";

    if (!content.trim()) {
        return {
            codes: [],
            diagnostics: ["EMPTY_INPUT"],
        };
    }

    let rawValues: string[] = [];

    if (format === "json") {
        try {
            const parsed = JSON.parse(content) as unknown;
            if (Array.isArray(parsed)) {
                rawValues = parsed.map((entry) => String(entry));
            } else if (parsed && typeof parsed === "object" && Array.isArray((parsed as any).codes)) {
                rawValues = (parsed as any).codes.map((entry: unknown) => String(entry));
            } else {
                diagnostics.push("JSON_SCHEMA_UNSUPPORTED");
            }
        } catch {
            diagnostics.push("JSON_PARSE_FAILED");
        }
    } else if (format === "csv") {
        const lines = content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        if (lines.length === 0) {
            diagnostics.push("CSV_EMPTY");
        }
        for (const line of lines) {
            const firstCell = line.split(",")[0] || "";
            rawValues.push(firstCell);
        }
    } else {
        rawValues = content
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);
    }

    const normalized = rawValues
        .map(normalizeCode)
        .filter((value) => value.length > 0);

    const deduped = Array.from(new Set(normalized));

    if (deduped.length === 0) {
        diagnostics.push("NO_VALID_CODES");
    }

    return {
        codes: deduped,
        diagnostics,
    };
}

let bootstrapPromise: Promise<void> | null = null;

export async function ensureCohortCodeListTables() {
    if (!bootstrapPromise) {
        bootstrapPromise = (async () => {
            const db = await getDb();
            await db.execute(
                `CREATE TABLE IF NOT EXISTS cohort_code_list_ingestions (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    protocol_id TEXT NOT NULL,
                    file_name TEXT,
                    status TEXT NOT NULL,
                    code_count INTEGER NOT NULL,
                    codes_json TEXT NOT NULL,
                    diagnostics_json TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )`
            );

            await db.execute(
                `CREATE TABLE IF NOT EXISTS cohort_code_set_requests (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    protocol_id TEXT NOT NULL,
                    protocol_title TEXT,
                    source_file_name TEXT,
                    extraction_method TEXT,
                    missing_code_sets_json TEXT NOT NULL,
                    rationale TEXT,
                    status TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )`
            );
        })().catch((error) => {
            bootstrapPromise = null;
            throw error;
        });
    }

    await bootstrapPromise;
}

export async function createCodeListIngestion(input: {
    workspaceId: string;
    protocolId: string;
    fileName?: string;
    codes: string[];
    diagnostics?: string[];
}) {
    await ensureCohortCodeListTables();
    const db = await getDb();

    const now = new Date().toISOString();
    const id = `code-ingestion-${randomUUID()}`;

    await db.execute(
        `INSERT INTO cohort_code_list_ingestions (
            id, workspace_id, protocol_id, file_name, status, code_count, codes_json, diagnostics_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            id,
            input.workspaceId,
            input.protocolId,
            input.fileName || null,
            "finalize_required",
            input.codes.length,
            JSON.stringify(input.codes),
            JSON.stringify(input.diagnostics || []),
            now,
            now,
        ]
    );

    return {
        id,
        status: "finalize_required" as const,
        codeCount: input.codes.length,
    };
}

export async function createCodeSetRequest(input: {
    workspaceId: string;
    protocolId: string;
    protocolTitle?: string;
    sourceFileName?: string;
    extractionMethod?: string;
    missingCodeSets: string[];
    rationale?: string;
}) {
    await ensureCohortCodeListTables();
    const db = await getDb();

    const now = new Date().toISOString();
    const id = `code-set-request-${randomUUID()}`;

    await db.execute(
        `INSERT INTO cohort_code_set_requests (
            id, workspace_id, protocol_id, protocol_title, source_file_name, extraction_method,
            missing_code_sets_json, rationale, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            id,
            input.workspaceId,
            input.protocolId,
            input.protocolTitle || null,
            input.sourceFileName || null,
            input.extractionMethod || null,
            JSON.stringify(input.missingCodeSets || []),
            input.rationale || null,
            "requested",
            now,
            now,
        ]
    );

    return {
        id,
        status: "requested" as const,
    };
}

function termToCandidate(term: string, rank: number) {
    const code = term
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 32) || "concept";

    return {
        conceptId: `C${rank + 1}${Math.abs(code.length * 137 + rank * 23)}`,
        conceptName: `${term} concept ${rank + 1}`,
        vocabulary: "ATHENA",
        code: code.toUpperCase(),
        confidence: Number((0.82 - rank * 0.11).toFixed(2)),
    };
}

export function buildDeterministicCodeAgentMappings(criteriaTerms: string[]) {
    return (criteriaTerms || [])
        .map((term) => term.trim())
        .filter((term) => term.length > 0)
        .slice(0, 12)
        .map((term) => ({
            term,
            candidates: [termToCandidate(term, 0), termToCandidate(term, 1)],
        }));
}
