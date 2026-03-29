import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

const NEXUS_BASE_URL = process.env.NEXUS_BASE_URL || "https://nexus.clinivisa.com";
const NEXUS_API_KEY = process.env.NEXUS_API_KEY;

export async function POST(req: NextRequest) {
    let endpoint = "";
    try {
        const body = await req.json();
        endpoint = body.endpoint;
        const { data, method = 'POST' } = body;

        console.log(`[Nexus Proxy] Forwarding ${method} to ${NEXUS_BASE_URL}${endpoint}`);

        if (!endpoint) {
            return NextResponse.json({ error: "Missing endpoint" }, { status: 400 });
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
        const targetUrl = `${NEXUS_BASE_URL}${endpoint}`;
        console.error(`[Nexus API Proxy] Failed for ${targetUrl}:`, err.response?.data || err.message);
        return NextResponse.json(
            { 
                error: err.response?.data?.error || err.message,
                details: `Proxy failed targeting: ${targetUrl}`,
                remoteResponse: err.response?.data
            }, 
            { status: err.response?.status || 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const endpoint = searchParams.get("endpoint");

    if (!endpoint) {
        return NextResponse.json({ error: "Missing endpoint" }, { status: 400 });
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
        const targetUrl = `${NEXUS_BASE_URL}${endpoint}`;
        console.error(`[Nexus API Proxy] Failed for ${targetUrl}:`, err.response?.data || err.message);
        return NextResponse.json(
            { 
                error: err.response?.data?.error || err.message,
                details: `Proxy failed targeting: ${targetUrl}`
            }, 
            { status: err.response?.status || 500 }
        );
    }
}
