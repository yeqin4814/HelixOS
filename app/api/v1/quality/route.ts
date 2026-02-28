import { getQualityScores } from "@/lib/domain/quality/quality-score-service"

export async function GET() {
    const qualityScores = getQualityScores()
    return Response.json(qualityScores)
}
