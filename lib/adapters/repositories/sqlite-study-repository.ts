import { db } from "../../db";
import { IStudyRepository } from "../../domain/ports/study-repository";

/**
 * SQLite implementation of Study Repository (Phase 5: Repository Pattern)
 * 
 * Centralizes clinical study data access, including Target Trial Emulation (TTE)
 * and cohort feasibility queries. Decouples CTEService from database schema (F11).
 */
export class SQLiteStudyRepository implements IStudyRepository {

    /**
     * Get the initial population count for a given data source.
     */
    async getCohortCount(sourceId: string): Promise<number> {
        // Warning: Using dynamic sourceId requires strict validation to prevent SQL injection.
        // In this architecture, sourceId is a validated enum/alias from the metadata layer.
        const rows = await db.query(`SELECT COUNT(*) as n FROM ${sourceId}`);
        return Number(rows[0]?.n || 0);
    }

    /**
     * Executes the complex TTE SQL query to fetch raw survival days.
     */
    async getTTESurvivalData(inclusion: string, limit: number = 1000): Promise<any[]> {
        const sql = `
            WITH initial_cohort AS (
                SELECT 
                    p.id as patient_id,
                    c.onset_date as index_date
                FROM synthea_patients p
                JOIN synthea_conditions c ON p.id = c.patient_id
                WHERE c.display LIKE ?
            ),
            outcomes AS (
                SELECT 
                    ic.patient_id,
                    ic.index_date,
                    MIN(e.start_date) as outcome_date
                FROM initial_cohort ic
                LEFT JOIN synthea_encounters e ON ic.patient_id = e.patient_id AND e.start_date > ic.index_date
                GROUP BY ic.patient_id, ic.index_date
            )
            SELECT 
                patient_id,
                julianday(IFNULL(outcome_date, date('now'))) - julianday(index_date) as survival_days,
                CASE WHEN outcome_date IS NOT NULL THEN 1 ELSE 0 END as event
            FROM outcomes
            WHERE survival_days >= 0
            LIMIT ?
        `;

        return await db.query(sql, [inclusion, limit]);
    }

    /**
     * Mock/Placeholder for site feasibility (F9 Decomposition Target)
     */
    async getSiteFeasibility(filters: string, geo: string): Promise<any[]> {
        return [
            { site: "MD Anderson Cancer Center (Region 1)", matchedPatients: 340, avgEnrolmentTime: "22 days" },
            { site: "Memorial Sloan Kettering (Region 2)", matchedPatients: 290, avgEnrolmentTime: "25 days" },
            { site: "Community Oncology Alliance (Region 3)", matchedPatients: 850, avgEnrolmentTime: "18 days" }
        ];
    }

    async getProtocolEfficiency(metrics: any): Promise<number> {
        return 0.78; // Mocked baseline
    }
}

export const studyRepository = new SQLiteStudyRepository();
