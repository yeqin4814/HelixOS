"use server"

import { SQLiteAccessRepository } from "../adapters/repositories/sqlite-access-repository"
import { AccessAgentAdapter, AccessRequest } from "@/packages/core/agents/src/access-agent"
import { ProcessAccessRequestUseCase } from "../use-cases/process-access-request"

import { revalidatePath, revalidateTag } from "next/cache"

/**
 * Server Action to evaluate access requests.
 * Uses Clean Architecture UseCase for orchestration.
 */
export async function evaluateAccessRequestAction(request: AccessRequest) {
    console.log("[SERVER ACTION] Processing request:", request.assetId);

    const repository = new SQLiteAccessRepository();
    const evaluator = new AccessAgentAdapter();
    const useCase = new ProcessAccessRequestUseCase(repository, evaluator);

    const result = await useCase.execute(request);

    revalidatePath('/command-center')
    revalidatePath('/marketplace')
    revalidateTag('access-requests', 'max')

    return result;
}

import { unstable_cache } from "next/cache"

export const getRequestsAction = unstable_cache(
    async () => {
        try {
            const repository = new SQLiteAccessRepository();
            return await repository.findAll();
        } catch (error) {
            console.error("[ACCESS ACTION] Failed to fetch requests:", error);
            return []; // Return empty instead of 500
        }
    },
    ['access-requests'],
    { revalidate: 60, tags: ['access-requests'] }
);

export async function updateRequestStatusAction(
    requestId: string,
    status: "APPROVED" | "REJECTED" | "ESCALATED",
    reasoning?: string[],
    issueId?: string
) {
    console.log(`[SERVER ACTION] Updating request ${requestId} to ${status}`);

    try {
        const repository = new SQLiteAccessRepository();
        const request = await repository.findById(requestId);

        if (!request) throw new Error("Request not found");
        const existingRequest = request.toJSON()

        request.applyDecision({
            status,
            reasoning: reasoning || existingRequest.reasoning,
            riskScore: existingRequest.riskScore,
            approvedDuration: existingRequest.approvedDuration || undefined,
            issueId
        });

        await repository.update(request);

        revalidatePath('/command-center')
        revalidatePath('/marketplace')
        revalidateTag('access-requests', 'max')
        return { success: true }
    } catch (error) {
        console.error("[SERVER ACTION] Failed to update request status:", error)
        return { success: false, error }
    }
}
