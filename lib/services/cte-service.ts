import { db } from "@/lib/db";
import { TTEBlueprint, TTEAnalysisResult } from "../domain/semantic-types";

interface CohortRow {
    patient_id: string;
    survival_days: number;
    event: number;
}

/**
 * Clinical Trial Emulation (CTE) Service
 * 
 * Provides functional Target Trial Emulation logic by executing 
 * parameterized SQL queries against clinical data models.
 */
export class CTEService {

    /**
     * Executes a TTE Emulation based on a blueprint.
     */
    async runEmulation(blueprintId: string, sourceId: string): Promise<TTEAnalysisResult> {
        // 1. Fetch Blueprint (Using a more realistic one for the implementation)
        const blueprint = await this.getBlueprint(blueprintId);

        console.log(`[CTE SERVICE] Initializing Emulation for: ${blueprint.name}`);

        // 2. Perform Initial Sample Count (n_initial)
        const initialCountRes = await db.query(`SELECT COUNT(*) as n FROM ${sourceId}`) as { n: number }[];
        const n_initial = Number(initialCountRes[0]?.n || 0);

        // 3. Construct and Execute the TTE SQL (Physicalizing the simulation)
        // Logic: Patients with 'Viral sinusitis' (Index = onset_date) 
        // to next encounter (Outcome = start_date)
        const sql = `
            WITH initial_cohort AS (
                SELECT 
                    p.id as patient_id,
                    c.onset_date as index_date
                FROM synthea_patients p
                JOIN synthea_conditions c ON p.id = c.patient_id
                WHERE c.display LIKE '%Viral sinusitis%'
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
            LIMIT 1000
        `;

        const cohortRows = await db.query(sql) as any as CohortRow[];
        const n_final = cohortRows.length;
        const n_excluded = n_initial - n_final;

        // 4. Generate KM Curve Data (Aggregated)
        const km_data = this.generateKMData(cohortRows);

        return {
            status: 'Complete',
            blueprintId,
            n_initial,
            n_excluded,
            n_final,
            attritionForecast: n_final < (n_initial * 0.1) ? "HIGH (Small Sample Size)" : "MODERATE (Stable)",
            km_data
        };
    }

    private async getBlueprint(id: string): Promise<TTEBlueprint> {
        // Mock lookup - in Phase 2 this will fetch from context_nodes/metadata
        return {
            id,
            name: "Viral Sinusitis Recovery Blueprint",
            description: "Analyzes 'Time to Next Encounter' for patients diagnosed with Viral Sinusitis.",
            inclusionCriteria: ["display LIKE '%Viral sinusitis%'"],
            exclusionCriteria: [],
            indexDateColumn: "onset_date",
            targetOutcomeColumn: "start_date",
            followUpDays: 365
        };
    }

    private generateKMData(rows: CohortRow[]): Array<{ day: number, survival: number }> {
        if (rows.length === 0) return [{ day: 0, survival: 1.0 }];

        // Sort by survival days
        const sorted = [...rows].sort((a, b) => a.survival_days - b.survival_days);

        let currentSurvival = 1.0;
        const total = rows.length;
        const km: Array<{ day: number, survival: number }> = [{ day: 0, survival: 1.0 }];

        // Generate up to 10 points for the curve
        const step = Math.max(1, Math.floor(total / 10));
        for (let i = 0; i < sorted.length; i += step) {
            const row = sorted[i];
            const eventCount = sorted.slice(0, i + 1).filter(r => r.event === 1).length;
            currentSurvival = (total - eventCount) / total;
            km.push({ day: Math.max(0, Math.floor(row.survival_days)), survival: Number(currentSurvival.toFixed(4)) });
        }

        // Ensure final point
        const finalRow = sorted[sorted.length - 1];
        const finalEventCount = sorted.filter(r => r.event === 1).length;
        km.push({ day: Math.floor(finalRow.survival_days), survival: Number(((total - finalEventCount) / total).toFixed(4)) });

        return km;
    }
}

export const cteService = new CTEService();
