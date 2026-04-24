import { AccessRequest } from "@/packages/core/agents/src/access-agent";
/**
 * Server Action to evaluate access requests.
 * Uses Clean Architecture UseCase for orchestration.
 */
export declare function evaluateAccessRequestAction(request: AccessRequest): Promise<any>;
export declare const getRequestsAction: () => Promise<any[]>;
export declare function updateRequestStatusAction(requestId: string, status: "APPROVED" | "REJECTED" | "ESCALATED", reasoning?: string[], issueId?: string): Promise<{
    success: boolean;
    error?: undefined;
} | {
    success: boolean;
    error: unknown;
}>;
//# sourceMappingURL=access-actions.d.ts.map