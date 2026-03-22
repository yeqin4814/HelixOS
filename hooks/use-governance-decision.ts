import { useState } from "react"
import { evaluateAccessRequestAction } from "@/lib/actions/access-actions"
import { mapAuthRoleToAccessRole } from "@/lib/domain/access/user-role"

export interface RequestDecisionPayload {
    assetId: string;
    assetTitle: string;
    intent: string;
    user: any;
    role: any;
}

export function useGovernanceDecision({
    addRequest,
    approveAsset
}: {
    addRequest: (r: any) => void;
    approveAsset: (id: string) => void;
}) {
    const [result, setResult] = useState<{ status: "APPROVED" | "REJECTED" | "ESCALATED"; reasoning: string[]; approvedDuration?: string } | null>(null)
    const [isDataReady, setIsDataReady] = useState(false)

    const executeDecision = async (payload: RequestDecisionPayload) => {
        try {
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("GATEWAY_TIMEOUT")), 120000)
            )

            const decision: any = await Promise.race([
                evaluateAccessRequestAction({
                    userId: payload.user?.id || "unknown-user",
                    assetId: payload.assetId,
                    assetName: payload.assetTitle,
                    requesterName: payload.user?.name || payload.user?.email || "Unknown User",
                    planOfUse: payload.intent,
                    userRole: mapAuthRoleToAccessRole(payload.role)
                }),
                timeoutPromise
            ])

            const status = decision.status as "APPROVED" | "REJECTED" | "ESCALATED"
            const finalResult = {
                status,
                reasoning: decision.reasoning,
                approvedDuration: decision.approvedDuration
            }

            setResult(finalResult)
            setIsDataReady(true)

            addRequest({
                id: decision.id,
                assetId: payload.assetId,
                assetName: payload.assetTitle,
                requester: payload.user?.name || payload.user?.email || "Current User",
                status: finalResult.status,
                reasoning: finalResult.reasoning,
                justification: payload.intent,
                timestamp: new Date().toISOString(),
                approvedDuration: finalResult.approvedDuration,
                issueId: finalResult.status === "ESCALATED" || finalResult.status === "REJECTED" ? `INC-${Math.floor(Math.random() * 1000)}` : undefined
            })

            if (status === "APPROVED") {
                approveAsset(payload.assetId)
            }
        } catch (error) {
            console.error("Access Request Failed:", error)
            const isTimeout = error instanceof Error && error.message === "GATEWAY_TIMEOUT"
            
            const errorResult = {
                status: "ESCALATED" as const,
                reasoning: isTimeout
                    ? ["Agent Gateway Timeout: Request complexity exceeded processing window.", "Automatic escalation to Human Review initiated for safety."]
                    : ["System Analysis Error: Unable to complete governance audit.", error instanceof Error ? error.message : "Internal Socket Error"],
                approvedDuration: "0 days"
            }
            setResult(errorResult)
            setIsDataReady(true)
        }
    }

    return { result, isDataReady, executeDecision }
}
