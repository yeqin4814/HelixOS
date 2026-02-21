import { db } from "@/lib/db"
import { assessAccessRisk, AccessRequest } from "@/lib/agents/gatekeeper"

export async function POST(request: Request) {
    try {
        const body = await request.json() as AccessRequest

        // Use Gatekeeper Agent to assess risk
        const assessment = await assessAccessRisk(body)

        // Log request in DB if possible
        try {
            await db.execute(
                "INSERT INTO access_requests (user_id, asset_id, role, sensitivity, risk_score, decision) VALUES (?, ?, ?, ?, ?, ?)",
                [body.userId, body.assetId, body.role, body.sensitivity, assessment.riskScore, assessment.decision]
            )
        } catch (e) {
            console.warn("Could not log access request to DB, table may not exist.")
        }

        return Response.json({
            success: true,
            request: body,
            assessment
        })
    } catch (error) {
        return Response.json({ success: false, error: "Invalid request payload" }, { status: 400 })
    }
}
