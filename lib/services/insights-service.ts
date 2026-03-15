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

    /**
     * Estimates Synthetic Control Arm metrics.
     */
    async estimateSyntheticControlArm(diseaseModel: string, matchingAlgorithm: string): Promise<any> {
        console.log(`[INSIGHTS SERVICE] Estimating SCA for ${diseaseModel} using ${matchingAlgorithm}...`);
        
        // In a real system, this would query historical RWD (OMOP)
        // Here we simulate the logic
        const baseCohortSize = diseaseModel === 'oncology' ? 1200 : 450;
        const matchingRatio = matchingAlgorithm === 'psm' ? 0.82 : 0.95;
        const finalCohortSize = Math.floor(baseCohortSize * matchingRatio);

        return {
            source: "Helix OS RWD Datamart",
            populationCount: baseCohortSize,
            matchedCount: finalCohortSize,
            balanceMetric: matchingRatio.toFixed(2),
            hazardRatioEstimate: 0.68,
            confidenceInterval: [0.55, 0.81],
            methodology: `Non-interventional external comparator identified via ${matchingAlgorithm.toUpperCase()} matching against historical standard-of-care arms.`
        };
    }

    /**
     * Simulates Budget Impact on payers.
     */
    async simulateBudgetImpact(marketShare: number): Promise<any> {
        console.log(`[INSIGHTS SERVICE] Simulating Budget Impact for ${marketShare}% share...`);
        
        const treatedPatients = 25000;
        const monthlyCost = 12500;
        const totalImpact = treatedPatients * (marketShare / 100) * monthlyCost * 12;

        return {
            totalBudgetImpact: totalImpact,
            perMemberPerMonth: (totalImpact / 1000000 / 12).toFixed(4),
            assumptions: {
                treatedPatients,
                monthlyCost,
                uptakeHorizon: "12 Months"
            },
            recommendation: marketShare > 20 ? "Significant budget pressure: Consider risk-sharing agreement." : "Manageable impact for Tier 1 health plans."
        };
    }

    /**
     * Analyzes Patient Journey drop-offs.
     */
    async analyzePatientJourney(funnelStage: string): Promise<any> {
        console.log(`[INSIGHTS SERVICE] Analyzing journey drop-offs for ${funnelStage}...`);
        
        const stages = funnelStage === 'dx-rx' 
            ? ["Diagnosis", "Treatment Decision", "Rx Written"]
            : ["Rx Written", "Prior Auth Submitted", "Rx Fulfilled"];
            
        return {
            funnel: stages.map((s, i) => ({
                stage: s,
                retention: 100 - (i * 15 + Math.random() * 10),
                dropOffReason: i === 1 ? "Cost/Payer Block" : "Clinical Choice"
            })),
            criticalGap: stages[1],
            impactOnRevenue: "-12.5% annualized revenue leak due to friction at this stage."
        };
    }
}

export const insightsService = new InsightsService();

