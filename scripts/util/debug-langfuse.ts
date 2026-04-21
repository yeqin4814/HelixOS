import { getLangfuse } from "../lib/agents/observability/langfuse-bridge";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

async function debugConnection() {
    const host = process.env.LANGFUSE_BASE_URL || "https://cloud.langfuse.com";
    console.log(`🔍 Debugging connection to: ${host}`);
    
    try {
        const response = await fetch(`${host}/api/public/health`);
        console.log(`📡 Status: ${response.status} ${response.statusText}`);
        const text = await response.text();
        console.log(`📄 Response: ${text.substring(0, 200)}`);
        
        if (text.includes("<!DOCTYPE html>")) {
            console.error("❌ ERROR: The host is returning an HTML page instead of JSON API. Check if the URL is correct or if Cloudflare is blocking the request.");
        }
    } catch (error) {
        console.error("❌ Fetch failed:", error);
    }
}

debugConnection();
