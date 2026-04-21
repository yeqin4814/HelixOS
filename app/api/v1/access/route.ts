import { db } from "@/lib/db"
import { assessAccessRisk, AccessRequest } from "@/packages/core/agents/src/gatekeeper"
import { z } from "zod"
import { requireRole, validateJson } from "@/lib/api/route-security"

const accessRequestSchema = z.object({
    userId: z.string().min(1),
    role: z.string().min(1),
    assetId: z.string().min(1),
    sensitivity: z.enum(["Low", "Medium", "High", "Critical"]),
})

export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json()
        const validation = validateJson(accessRequestSchema, body)
        if ("response" in validation) return validation.response
        const accessRequest = validation.data as AccessRequest

        // Use Gatekeeper Agent to assess risk
        const assessment = await assessAccessRisk(accessRequest)

        // Log request in DB if possible
        try {
            await db.execute(
                "INSERT INTO access_requests (user_id, asset_id, role, sensitivity, risk_score, decision) VALUES (?, ?, ?, ?, ?, ?)",
                [accessRequest.userId, accessRequest.assetId, accessRequest.role, accessRequest.sensitivity, assessment.riskScore, assessment.decision]
            )
        } catch (e) {
            console.warn("Could not log access request to DB, table may not exist.")
        }

        return Response.json({
            success: true,
            request: accessRequest,
            assessment
        })
    } catch (error) {
        return Response.json({ success: false, error: "Invalid request payload" }, { status: 400 })
    }
}
