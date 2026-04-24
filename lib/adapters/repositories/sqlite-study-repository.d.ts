import { IStudyRepository } from "../../domain/ports/study-repository";
/**
 * SQLite implementation of Study Repository (Phase 5: Repository Pattern)
 *
 * Centralizes clinical study data access, including Target Trial Emulation (TTE)
 * and cohort feasibility queries. Decouples CTEService from database schema (F11).
 */
export declare class SQLiteStudyRepository implements IStudyRepository {
    /**
     * Get the initial population count for a given data source.
     */
    getCohortCount(sourceId: string): Promise<number>;
    /**
     * Executes the complex TTE SQL query to fetch raw survival days.
     */
    getTTESurvivalData(inclusion: string, limit?: number): Promise<any[]>;
    /**
     * Mock/Placeholder for site feasibility (F9 Decomposition Target)
     */
    getSiteFeasibility(filters: string, geo: string): Promise<any[]>;
    getProtocolEfficiency(metrics: any): Promise<number>;
}
export declare const studyRepository: SQLiteStudyRepository;
//# sourceMappingURL=sqlite-study-repository.d.ts.map