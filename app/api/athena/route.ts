import { NextRequest, NextResponse } from "next/server";
import { athenaAdapter } from "@/lib/adapters/athena";

// Temporary credentials for Athena
const MOCK_ATHENA_CREDS = { baseUrl: "https://athena.clinivisa.com" };

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query");

    if (!query) {
        return NextResponse.json({ error: "Missing query parameter" }, { status: 400 });
    }

    try {
        const results = await athenaAdapter.search(MOCK_ATHENA_CREDS, query);
        return NextResponse.json(results);
    } catch (err: any) {
        console.error("Athena Search API Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
