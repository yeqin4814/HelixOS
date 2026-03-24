import { AccessRequest, Issue } from "@/lib/types/marketplace"

/**
 * Pure function to map an Access Request to a potential Issue.
 * Follows SRP: Only responsible for converting Request -> Issue.
 * Follows OCP: Can be extended with more strategies without modifying the consumer.
 */
export function createIssueFromRequest(request: AccessRequest): Issue | null {
    if (!request.issueId) return null

    // Strategy Pattern for Issue Types
    if (request.status === "ESCALATED") {
        return {
            id: request.issueId,
            title: `Escalated Access: ${request.assetName}`,
            sev: "Sev2",
            status: "Open",
            time: "Just now",
            domain: "Data Access",
            impact: "Medium",
            sourceRequestId: request.id
        }
    }

    if (request.status === "REJECTED") {
        return {
            id: request.issueId,
            title: `Rejected Access: ${request.assetName}`,
            sev: "Sev3",
            status: "Open",
            time: "Just now",
            domain: "Data Access",
            impact: "Low",
            sourceRequestId: request.id
        }
    }

    return null
}
