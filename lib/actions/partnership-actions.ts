"use server"

import { revalidatePath } from "next/cache";
import { EvaluatePartnershipUseCase } from "../use-cases/evaluate-partnership";
import { AgentPartnershipAdapter } from "../adapters/repositories/agent-partnership-adapter";

// Shared adapter & use-case instances (DI via container suggested in long-term)
const adapter = new AgentPartnershipAdapter();
const useCase = new EvaluatePartnershipUseCase(adapter);

export async function initiatePartnershipAction(
    vendorId: string, 
    vendorName: string, 
    actionType: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT"
) {
    try {
        const result = await useCase.execute({ vendorId, vendorName, actionType });

        revalidatePath('/management/partnerships');
        return result;
    } catch (e) {
        console.error("Partnership action failed:", e);
        return { success: false, error: "Action processing failed" };
    }
}
