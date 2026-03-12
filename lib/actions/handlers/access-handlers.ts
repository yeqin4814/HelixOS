import { z } from "zod";
import { updateRequestStatusAction } from "../access-actions";
import { ActionHandler } from "../types";

export const accessHandlers: Record<string, ActionHandler> = {
    'EscalateAccessRequest': async (payload) => {
        const schema = z.object({
            requestId: z.string(),
            reason: z.string(),
            issueId: z.string().optional()
        });
        const { requestId, reason, issueId } = schema.parse(payload);
        return await updateRequestStatusAction(requestId, "ESCALATED", [reason], issueId);
    },
    'ProvisionAccessRole': async () => ({ success: true, message: "Access role provisioned successfully." }),
    'CertifyAccessReview': async () => ({ success: true, message: "Access review certified." }),
};
