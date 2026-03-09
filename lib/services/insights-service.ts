import { db } from "../db";
import { HCPCluster, HCPProfile } from "../domain/semantic-types";

/**
 * Medical Affairs Insights Service (HCP Behavior Hub)
 * 
 * Provides automated behavioral clustering and targeting for HCPs
 * based on interaction sentiment and frequency.
 */
export class InsightsService {

    /**
     * Clusters HCPs based on their interaction metrics.
     */
    async clusterHCPs(): Promise<HCPCluster[]> {
        console.log(`[INSIGHTS SERVICE] Clustering HCP behaviors...`);

        // SQL Query: Calculate Average Sentiment and Interaction Count per HCP
        // and Group into Clusters
        const sql = `
            WITH metrics AS (
                SELECT 
                    h.id,
                    h.adoption_tier,
                    COUNT(i.id) as int_count,
                    AVG(i.sentiment) as avg_sent
                FROM hcp_directory h
                LEFT JOIN hcp_interactions i ON h.id = i.hcp_id
                GROUP BY h.id, h.adoption_tier
            )
            SELECT 
                CASE 
                    WHEN avg_sent > 0.75 AND int_count >= 2 THEN 'Scientific Peers (Advocates)'
                    WHEN avg_sent BETWEEN 0.40 AND 0.75 THEN 'Pragmatic Adopters'
                    ELSE 'Skeptic / Low Interaction'
                END as clusterName,
                COUNT(*) as hcpCount,
                AVG(avg_sent) as averageSentiment
            FROM metrics
            GROUP BY clusterName
        `;

        const rows = await db.query(sql);

        return rows.map(r => ({
            clusterName: r.clusterName as string,
            hcpCount: r.hcpCount as number,
            averageSentiment: Number((r.averageSentiment as number || 0).toFixed(2)),
            topInteractions: ["Speaker Program", "MSL Deep Dive"] // Mocked top themes
        }));
    }

    /**
     * Identifies high-potential HCP targets for clinical advocacy.
     */
    async identifyTargets(): Promise<HCPProfile[]> {
        console.log(`[INSIGHTS SERVICE] Identifying top HCP targets...`);

        const rows = await db.query(`
            SELECT * FROM hcp_directory 
            WHERE adoption_tier = 'Early Adopter' 
            LIMIT 10
        `);

        return rows.map(r => ({
            id: r.id as string,
            name: r.name as string,
            specialty: r.specialty as string,
            region: r.region as string,
            adoptionTier: r.adoption_tier as string
        }));
    }
}

export const insightsService = new InsightsService();
