import { NextRequest, NextResponse } from "next/server";
import { omopService } from "@/lib/services/omop/omop-service";
import { athenaAdapter } from "@/lib/adapters/athena";
import { requireAuthenticated } from "@/lib/api/route-security";

// Temporary credentials for Athena (would be drawn from .env/auth in production)
const MOCK_ATHENA_CREDS = { baseUrl: "https://athena.clinivisa.com" };

export async function GET(req: NextRequest) {
    const authResult = await requireAuthenticated(req);
    if ("response" in authResult) return authResult.response;

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    try {
        if (action === "stats") {
            const tableName = searchParams.get("table");
            if (!tableName) return NextResponse.json({ error: "Missing table" }, { status: 400 });

            const stats = await omopService.getSchemaDetails(tableName);
            return NextResponse.json(stats);

        } else if (action === "list") {
            const tables = await omopService.listStagingTables();
            return NextResponse.json(tables);

        } else if (action === "profile") {
            const tableName = searchParams.get("table");
            if (!tableName) return NextResponse.json({ error: "Missing table" }, { status: 400 });

            const profile = await omopService.profileSourceTable(tableName);
            return NextResponse.json(profile);

        } else if (action === "ground") {
            const query = searchParams.get("query");
            const context = searchParams.get("context") || "unknown";

            if (!query) return NextResponse.json({ error: "Missing query" }, { status: 400 });

            // This invokes the "OMOP-Loop"
            const { clinicalMapper } = await import('@/lib/etl/ClinicalMapper');
            const mapping = await clinicalMapper.mapSourceValue(query, context, MOCK_ATHENA_CREDS);
            return NextResponse.json(mapping);

        } else if (action === "transform") {
            const tableName = searchParams.get("table");
            if (!tableName) return NextResponse.json({ error: "Missing table" }, { status: 400 });
            const table = searchParams.get('table');
            const tableNames = searchParams.get('tables')?.split(',') || (table ? [table] : []);
            
            if (tableNames.length > 1) {
                const multiManifest = await omopService.generateMultiSourceManifest(tableNames);
                return NextResponse.json(multiManifest);
            }
            if (table) {
                const manifest = await omopService.generateManifest(table);
                return NextResponse.json(manifest);
            }
            return NextResponse.json({ error: 'No table(s) specified' }, { status: 400 });

        } else if (action === "qa") {
            const tableName = searchParams.get("table");
            if (!tableName) return NextResponse.json({ error: "Missing table" }, { status: 400 });

            const samples = await omopService.getQASamples(tableName, 100);
            return NextResponse.json(samples);
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 });

    } catch (err: any) {
        console.error("OMOP API Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const authResult = await requireAuthenticated(req);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await req.json();

        if (body.action === 'upload') {
            const { tableName, columns, rows, isFirstChunk } = body;
            if (!tableName || !columns || !rows) {
                return NextResponse.json({ error: "Missing required upload parameters" }, { status: 400 });
            }
            const { ingestionService } = await import('@/lib/etl/IngestionService');
            await ingestionService.uploadStagingData(tableName, columns, rows, isFirstChunk !== false);
            return NextResponse.json({ success: true, message: `Staging table '${tableName}' structured and loaded.` });
        } else if (body.action === 'execute') {
            const { tableName } = body;
            if (!tableName) return NextResponse.json({ error: "Missing required execution parameters" }, { status: 400 });

            const results = await omopService.executeTransformation([tableName]);
            return NextResponse.json(results);
        } else if (body.action === 'multi-execute') {
            const { tableNames } = body;
            if (!tableNames || !Array.isArray(tableNames)) return NextResponse.json({ error: "Missing required table list" }, { status: 400 });

            const results = await omopService.executeTransformation(tableNames);
            return NextResponse.json(results);
        } else if (body.action === 'save-schema') {
            const { tableName, mappings } = body;
            if (!tableName || !mappings) return NextResponse.json({ error: "Missing table or mapping data" }, { status: 400 });
            
            await omopService.saveSchemaMapping(tableName, mappings);
            return NextResponse.json({ success: true, message: "Schema mapping persisted to Unified Brain" });
        }

        const { mapping, user } = body;

        if (!mapping || !user) {
            return NextResponse.json({ error: "Mapping payload and user identity required" }, { status: 400 });
        }

        await omopService.approveMapping(mapping, user);
        return NextResponse.json({ success: true, message: "Lineage committed to OMOP Metadata" });
    } catch (err: any) {
        console.error("OMOP API Post Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
