import { db } from "../../db";
/**
 * SQLite implementation of HCP Repository (Phase 5: Repository Pattern)
 *
 * Encapsulates the SQL complexity for HCP analytics into a dedicated adapter,
 * satisfying the Repository Pattern (F11) and ensuring SRP for services.
 */
export class SQLiteHCPRepository {
    /**
     * Group HCPs into behavioral clusters via SQL aggregate metrics.
     */
    async getHCPClusters() {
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
            clusterName: r.clusterName,
            hcpCount: r.hcpCount,
            averageSentiment: Number((r.averageSentiment || 0).toFixed(2)),
            topInteractions: ["Speaker Program", "MSL Deep Dive"]
        }));
    }
    /**
     * Retrieve prioritised HCP profiles for clinical advocacy.
     */
    async getTopTargets(limit = 10) {
        const rows = await db.query(`
            SELECT * FROM hcp_directory 
            WHERE adoption_tier = 'Early Adopter' 
            LIMIT ?
        `, [limit]);
        return rows.map(r => ({
            id: r.id,
            name: r.name,
            specialty: r.specialty,
            region: r.region,
            adoptionTier: r.adoption_tier
        }));
    }
    /**
     * Fetch a specific HCP by identifier.
     */
    async getHCPById(id) {
        const rows = await db.query('SELECT * FROM hcp_directory WHERE id = ?', [id]);
        if (rows.length === 0)
            return undefined;
        const r = rows[0];
        return {
            id: r.id,
            name: r.name,
            specialty: r.specialty,
            region: r.region,
            adoptionTier: r.adoption_tier
        };
    }
}
// Singleton for service consumption
export const hcpRepository = new SQLiteHCPRepository();
//# sourceMappingURL=sqlite-hcp-repository.js.map