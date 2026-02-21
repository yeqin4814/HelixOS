import { db } from "@/lib/db"

export async function GET() {
    // Mock data for quality scores
    const qualityScores = [
        { assetId: "1", score: 98, status: "healthy" },
        { assetId: "2", score: 85, status: "warning" },
        { assetId: "3", score: 92, status: "healthy" },
        { assetId: "4", score: 78, status: "warning" },
        { assetId: "5", score: 95, status: "healthy" },
    ]
    return Response.json(qualityScores)
}
