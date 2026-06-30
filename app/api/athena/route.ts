import { NextResponse } from "next/server";
import { athenaAdapter } from "@/lib/adapters/athena";
import { jsonBadRequest, withApiHandler } from "@/lib/api/response-helpers";

// Temporary credentials for Athena
const MOCK_ATHENA_CREDS = { baseUrl: "https://athena.clinivisa.com" };

export const GET = withApiHandler(async (req: Request) => {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query");

    if (!query) {
        return jsonBadRequest("Missing query parameter");
    }

    const results = await athenaAdapter.search(MOCK_ATHENA_CREDS, query);
    return NextResponse.json(results);
});
