import { HCPCluster, HCPProfile } from "../semantic-types";
/**
 * HCP Repository Port (Phase 5: Repository Pattern)
 *
 * Defines the contract for data access related to healthcare professionals,
 * their clusters, and clinical advocacy targeting.
 */
export interface IHCPRepository {
    getHCPClusters(): Promise<HCPCluster[]>;
    getTopTargets(limit?: number): Promise<HCPProfile[]>;
    getHCPById(id: string): Promise<HCPProfile | undefined>;
}
//# sourceMappingURL=hcp-repository.d.ts.map