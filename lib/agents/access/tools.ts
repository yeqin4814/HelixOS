/**
 * Access Agent — Tools
 */

import { tool } from '@voltagent/core';
import { z } from 'zod';

export const accessRequestTool = tool({
    name: 'check_access_request',
    description: 'Check the status of an access request or evaluate new request',
    parameters: z.object({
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
    name: 'evaluate_access_intent',
    description: 'Evaluate a user\'s plan of use against data access policy using Clinivisa LLM',
    parameters: z.object({
        userId: z.string().describe('User requesting access'),
        assetId: z.string().describe('Asset ID'),
        planOfUse: z.string().describe('User\'s proposed research plan'),
        userRole: z.string().describe('Role of the user'),
    }),
    execute: async (args) => {
        const { evaluateAccessRequest } = await import('../access-agent');
        return evaluateAccessRequest({
            ...args,
            assetName: "Unknown Asset (Tool Call)",
            requesterName: "Unknown User (Tool Call)"
        });
    },
});
