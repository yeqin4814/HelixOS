import { NextResponse } from "next/server";
import { getInsightsResultsFromDB, saveInsightResultToDB } from "@/lib/insights/insights-db";
import { requireRole } from "@/lib/api/route-security";

export async function GET(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead", "medtech_user"]);
    if ("response" in authResult) return authResult.response;

    try {
        const results = await getInsightsResultsFromDB();
        return NextResponse.json({ results });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to fetch insights" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead", "medtech_user"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await req.json();
        const result = await saveInsightResultToDB(body);
        return NextResponse.json({ result });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to save insight" }, { status: 500 });
    }
}
