/**
 * Impact Analysis Domain Service
 *
 * Pure business logic for assessing lineage impact, blast radius, and
 * generating risk classifications for proposed schema changes.
 * No React, no UI styling — testable with plain unit tests.
 */

export type ImpactRisk = "Critical" | "High" | "Medium" | "Low";

export interface ImpactItem {
    id: string;
    asset: string;
    type: string;
    impact: string;
    risk: ImpactRisk;
}

export interface ImpactReport {
    targetAsset: string;
    proposedChange: string;
    blastRadius: number;
    criticalImpacts: number;
    downstreamApps: number;
    affectedMarkets: string[];
    riskLevel: ImpactRisk;
}

/**
 * Generates a mock impact report for a given asset ID.
 * In production, this would query a lineage graph database.
 * Previously, this data was hardcoded inside the `page.tsx` render function.
 */
export function generateImpactReport(assetId: string): ImpactReport {
    return {
        targetAsset: "Oncology_Gold_Standard",
        proposedChange: "Migration to clinical_schema v3.2.0 (Drop column 'patient_id_obs')",
        blastRadius: 14,
        criticalImpacts: 3,
        downstreamApps: 5,
        affectedMarkets: ["US", "EU", "APAC"],
        riskLevel: "High",
    };
}

/**
 * Generates downstream breach items for a given asset.
 * Previously hardcoded inline in the page component.
 */
export function getDownstreamBreaches(assetId: string): ImpactItem[] {
    return [
        { id: "IMP-1", asset: "Claims_Aggregator", type: "Transformation", impact: "Breaking: Reference column missing", risk: "Critical" },
        { id: "IMP-2", asset: "Clinics_Master_Index", type: "Primary Key", impact: "Potential join failure", risk: "High" },
        { id: "IMP-3", asset: "Sales_Discovery_Dashboard", type: "BI Dashboard", impact: "Visual breakage (3 charts)", risk: "Medium" },
        { id: "IMP-4", asset: "Patient_Retention_Model", type: "ML Feature", impact: "Model drift: missing feature input", risk: "Critical" },
    ];
}

/**
 * Classifies the overall severity of an impact report.
 * Returns the count of items at each risk tier.
 */
export function classifyImpactSeverity(items: ImpactItem[]): Record<ImpactRisk, number> {
    return items.reduce(
        (acc, item) => {
            acc[item.risk] = (acc[item.risk] || 0) + 1;
            return acc;
        },
        { Critical: 0, High: 0, Medium: 0, Low: 0 } as Record<ImpactRisk, number>
    );
}

/**
 * Determines if a proposed change should be blocked based on impact thresholds.
 */
export function shouldBlockChange(report: ImpactReport, items: ImpactItem[]): {
    blocked: boolean;
    reason: string;
} {
    const severity = classifyImpactSeverity(items);
    if (severity.Critical >= 2) {
        return { blocked: true, reason: `${severity.Critical} critical downstream failures detected` };
    }
    if (report.blastRadius > 20) {
        return { blocked: true, reason: `Blast radius of ${report.blastRadius} exceeds safe threshold (20)` };
    }
    return { blocked: false, reason: "Change within acceptable risk parameters" };
}
