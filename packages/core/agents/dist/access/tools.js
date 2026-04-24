/**
 * Access Agent — Tools
 */
import { tool } from 'ai';
import { z } from 'zod';
export const accessRequestTool = tool({
    description: 'Check the status of an access request or evaluate new request',
    inputSchema: z.object({
        requestId: z.string().optional().describe('Existing request ID'),
        userId: z.string().optional().describe('User requesting access'),
        assetId: z.string().optional().describe('Asset to access'),
        accessLevel: z.enum(['read', 'write', 'admin']).optional(),
    }),
    execute: async (args) => {
        if (args.requestId) {
            return { requestId: args.requestId, status: 'pending', approver: 'data-steward@company.com' };
        }
        return {
            canAutoApprove: args.accessLevel === 'read',
            riskScore: args.accessLevel === 'admin' ? 8 : args.accessLevel === 'write' ? 5 : 2,
            requiredApprovals: args.accessLevel === 'read' ? 0 : 1,
        };
    },
});
export const evaluateAccessIntentTool = tool({
    description: 'Evaluate a user\'s plan of use against data access policy for a specific asset.',
    inputSchema: z.object({
        userId: z.string().describe('User requesting access'),
        assetId: z.string().describe('Asset ID'),
        planOfUse: z.string().describe('User\'s proposed research plan'),
        userRole: z.string().describe('Role of the user'),
    }),
    execute: async (args) => {
        const { generateText } = await import('ai');
        const { reasoningModel } = await import('../voltagent-config');
        const prompt = `
            Evaluate the following data access request for policy compliance:
            User Role: ${args.userRole}
            Asset: ${args.assetId}
            Plan of Use: ${args.planOfUse}
            
            # Policy Rules:
            1. R&D roles can read most assets.
            2. Commercial roles require escalation for clinical datasets.
            3. Any mention of "Verification" or "Testing" for production assets should be ESCLATED.
            
            # Output Format (JSON):
            { 
              "status": "APPROVED" | "REJECTED" | "ESCALATED", 
              "reasoning": ["Concise point 1", "Concise point 2"], // Maximum 3 very short points
              "riskScore": 0-100 
            }
        `;
        try {
            const { defaultModel } = await import('../voltagent-config');
            const { text } = await generateText({
                model: defaultModel,
                prompt,
                system: "You are the Helix OS Policy Auditor."
            });
            return JSON.parse(text);
        }
        catch (e) {
            return { status: "ESCALATED", reasoning: ["Policy engine fallback due to execution failure."], riskScore: 100 };
        }
    },
});
//# sourceMappingURL=tools.js.map