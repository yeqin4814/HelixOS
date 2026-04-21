import { db } from "@/lib/db"
import { MOCK_DATASETS } from "@/lib/data/marketplace-data"

export async function GET() {
    try {
        // Try to query the assets table if it exists
        const assets = await db.query("SELECT * FROM assets")
        if (assets && assets.length > 0) {
            return Response.json(assets)
        }
        return Response.json(MOCK_DATASETS)
    } catch (error) {
        // Fallback to mock data if table doesn't exist
        return Response.json(MOCK_DATASETS)
    }
}
