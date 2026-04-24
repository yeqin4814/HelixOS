import { HCPCluster, HCPProfile } from "../../domain/semantic-types";
import { IHCPRepository } from "../../domain/ports/hcp-repository";
/**
 * SQLite implementation of HCP Repository (Phase 5: Repository Pattern)
 *
 * Encapsulates the SQL complexity for HCP analytics into a dedicated adapter,
 * satisfying the Repository Pattern (F11) and ensuring SRP for services.
 */
export declare class SQLiteHCPRepository implements IHCPRepository {
    /**
     * Group HCPs into behavioral clusters via SQL aggregate metrics.
     */
    getHCPClusters(): Promise<HCPCluster[]>;
    /**
     * Retrieve prioritised HCP profiles for clinical advocacy.
     */
    getTopTargets(limit?: number): Promise<HCPProfile[]>;
    /**
     * Fetch a specific HCP by identifier.
     */
    getHCPById(id: string): Promise<HCPProfile | undefined>;
}
export declare const hcpRepository: SQLiteHCPRepository;
//# sourceMappingURL=sqlite-hcp-repository.d.ts.map