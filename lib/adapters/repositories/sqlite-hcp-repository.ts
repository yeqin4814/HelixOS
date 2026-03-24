import { db } from "../../db";
import { HCPCluster, HCPProfile } from "../../domain/semantic-types";
import { IHCPRepository } from "../../domain/ports/hcp-repository";

/**
 * SQLite implementation of HCP Repository (Phase 5: Repository Pattern)
 * 
 * Encapsulates the SQL complexity for HCP analytics into a dedicated adapter,
 * satisfying the Repository Pattern (F11) and ensuring SRP for services.
 */
export class SQLiteHCPRepository implements IHCPRepository {

    /**
     * Group HCPs into behavioral clusters via SQL aggregate metrics.
     */
    async getHCPClusters(): Promise<HCPCluster[]> {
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
            topInteractions: ["Speaker Program", "MSL Deep Dive"]
        }));
    }

    /**
     * Retrieve prioritised HCP profiles for clinical advocacy.
     */
    async getTopTargets(limit: number = 10): Promise<HCPProfile[]> {
        const rows = await db.query(`
            SELECT * FROM hcp_directory 
            WHERE adoption_tier = 'Early Adopter' 
            LIMIT ?
        `, [limit]);

        return rows.map(r => ({
            id: r.id as string,
            name: r.name as string,
            specialty: r.specialty as string,
            region: r.region as string,
            adoptionTier: r.adoption_tier as string
        }));
    }

    /**
     * Fetch a specific HCP by identifier.
     */
    async getHCPById(id: string): Promise<HCPProfile | undefined> {
        const rows = await db.query('SELECT * FROM hcp_directory WHERE id = ?', [id]);
        if (rows.length === 0) return undefined;
        
        const r = rows[0];
        return {
            id: r.id as string,
            name: r.name as string,
            specialty: r.specialty as string,
            region: r.region as string,
            adoptionTier: r.adoption_tier as string
        };
    }
}

// Singleton for service consumption
export const hcpRepository = new SQLiteHCPRepository();
