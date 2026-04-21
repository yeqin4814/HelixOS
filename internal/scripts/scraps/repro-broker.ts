import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import {  runAgenticDQM  } from "@/packages/core/agents/src/agentic-dqm/agentic-dqm-agent";

async function test() {
    console.log("Testing AgenticDQM (Broker -> Auditor Loop)...");
    const res = await runAgenticDQM({
        type: 'CHAT',
        payload: {
            message: "I need a Churn Analysis fit score.",
            context: {
                userRole: 'Commercial Analyst',
                currentProject: 'Standard of Care Analysis'
            }
        }
    });
    console.log("RES:", JSON.stringify(res, null, 2));
}

test().catch(console.error);
