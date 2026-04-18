import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { requireAuthenticated } from "@/lib/api/route-security";

const NEXUS_BASE_URL = process.env.NEXUS_BASE_URL || "https://nexus.clinivisa.com";
const NEXUS_API_KEY = process.env.NEXUS_API_KEY;

const ALLOWED_PATHS = [
    "/api/health",
    "/api/protocols",
    "/api/protocols/search",
    "/api/protocols/upload",
    "/api/documents",
    "/api/documents/search",
    "/api/studies",
    "/api/studies/search",
    "/api/analysis",
];

function validateEndpoint(endpoint: string): string | null {
    if (!endpoint) return "Missing endpoint";
    if (endpoint.includes("..")) return "Endpoint not allowed";
    if (endpoint.includes("//")) return "Endpoint not allowed";
    if (/^[a-zA-Z]+:\/\//.test(endpoint)) return "Endpoint not allowed";
    if (!endpoint.startsWith("/")) return "Endpoint not allowed";

    const normalised = endpoint.split("?")[0].replace(/\/+$/, "");
    const allowed = ALLOWED_PATHS.some(
        (p) => normalised === p || normalised.startsWith(p + "/")
    );
    if (!allowed) return "Endpoint not allowed";

    return null;
}

export async function POST(req: NextRequest) {
    const auth = await requireAuthenticated(req);
    if ("response" in auth) return auth.response;

    let endpoint = "";
    try {
        const body = await req.json();
        endpoint = body.endpoint;
        const { data, method = 'POST' } = body;

        const validationError = validateEndpoint(endpoint);
        if (validationError) {
            return NextResponse.json({ error: validationError }, { status: 400 });
        }

        const acceptHeader = req.headers.get('accept') || 'application/json';
        const config = {
            headers: {
                'Authorization': NEXUS_API_KEY ? `Bearer ${NEXUS_API_KEY}` : '',
                'Content-Type': 'application/json',
                'Accept': acceptHeader
            }
        };

        const response = method === 'GET' 
            ? await axios.get(`${NEXUS_BASE_URL}${endpoint}`, config)
            : await axios.post(`${NEXUS_BASE_URL}${endpoint}`, data, config);

        return NextResponse.json(response.data);
    } catch (err: any) {
        console.error(`[Nexus API Proxy] Failed:`, err.message);
        return NextResponse.json(
            { error: "Proxy request failed" },
            { status: err.response?.status || 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    const auth = await requireAuthenticated(req);
    if ("response" in auth) return auth.response;

    const { searchParams } = new URL(req.url);
    const endpoint = searchParams.get("endpoint");

    const validationError = validateEndpoint(endpoint || "");
    if (validationError) {
        return NextResponse.json({ error: validationError }, { status: 400 });
    }

    try {
        const acceptHeader = req.headers.get('accept') || 'application/json';
        const response = await axios.get(`${NEXUS_BASE_URL}${endpoint}`, {
            headers: {
                'Authorization': NEXUS_API_KEY ? `Bearer ${NEXUS_API_KEY}` : '',
                'Accept': acceptHeader
            }
        });

        return NextResponse.json(response.data);
    } catch (err: any) {
        console.error(`[Nexus API Proxy] Failed:`, err.message);
        return NextResponse.json(
            { error: "Proxy request failed" },
            { status: err.response?.status || 500 }
        );
    }
}
