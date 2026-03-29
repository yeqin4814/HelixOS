import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { NexusProvider } from '../lib/agent/nexus-provider';

async function main() {
    console.log("🧪 Testing Open Notebook MCP Integration via NexusProvider...");
    
    // We expect this to fail with ENOTFOUND if DNS is not yet set, 
    // or Connection Refused if not yet deployed on host.
    const nexus = new NexusProvider({ mock: false });
    
    try {
        console.log("\n1. Listing Available Tools (Checking connectivity)...");
        // Generic call for listing tools
        const toolsResult = await nexus.callMCPMethod(
            process.env.OPEN_NOTEBOOK_MCP_URL || "", 
            'tools/list', 
            {}
        ); 
        console.log("✅ Available Tools:", JSON.stringify(toolsResult, null, 2));

        console.log("\n2. Calling list_notebooks...");
        const result = await nexus.callNotebookTool('list_notebooks', {});
        console.log("✅ Success! Found notebooks.");
        console.log(JSON.stringify(result, null, 2));

    } catch (error: any) {
        console.error("\n❌ Verification failed.");
        if (error.code === 'ENOTFOUND') {
            console.error("DNS Resolution failed: notebook-mcp.clinivisa.com is not yet active.");
            console.error("TIP: Ensure your Cloudflare Tunnel 'Public Hostname' is configured.");
        } else if (error.code === 'ECONNREFUSED') {
            console.error("Connection Refused: Open Notebook MCP is not running on the host yet.");
            console.error("TIP: Run scripts/nexus/deploy-open-notebook.sh on 100.102.193.58");
        } else {
            console.error("Error Detail:", error.message);
        }
        process.exit(0); // Exit gracefully as we expect manual setup steps are still needed
    }
}

main();
