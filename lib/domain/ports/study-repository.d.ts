/**
 * Study & Cohort Repository Port (Phase 5: Repository Pattern)
 *
 * Defines the contract for clinical trial execution (CTE),
 * patient cohort counting, and analytic feasibility data.
 */
export interface IStudyRepository {
    getCohortCount(sourceId: string): Promise<number>;
    getSiteFeasibility(filters: string, geo: string): Promise<any[]>;
    getProtocolEfficiency(metrics: any): Promise<number>;
}
//# sourceMappingURL=study-repository.d.ts.map