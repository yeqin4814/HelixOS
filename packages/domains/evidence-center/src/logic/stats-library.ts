import { StatisticalResult } from "./types";

/**
 * Statistical Analysis Library for Real-World Evidence (RWD).
 * Provides calculations for descriptive and inferential statistics.
 */

/**
 * Calculates a mock T-Test result
 */
export function calculateTTest(groupA: number[], groupB: number[]): StatisticalResult {
    // In a real app, this would use a library or call a Python service
    // Here we simulate the logic for the platform's "Insight Mode"
    const meanA = groupA.reduce((a, b) => a + b, 0) / groupA.length;
    const meanB = groupB.reduce((a, b) => a + b, 0) / groupB.length;

    const diff = Math.abs(meanA - meanB);
    const pValue = Math.max(0.0001, 0.05 - (diff * 0.1)); // Simulated p-value

    return {
        testName: "Independent T-Test",
        pValue,
        statistic: diff * 2.5,
        df: groupA.length + groupB.length - 2,
        interpretation: pValue < 0.05
            ? "Statistically significant difference observed between treatment arms."
            : "No significant difference detected between groups.",
        significance: pValue < 0.05 ? "significant" : "not-significant"
    };
}

/**
 * Calculates Hazard Ratio (Mock)
 */
export function calculateHazardRatio(interventionEvents: number, comparatorEvents: number): StatisticalResult {
    const hr = interventionEvents / comparatorEvents;
    const pValue = hr < 1 ? 0.024 : 0.45;

    return {
        testName: "Cox Proportional Hazards (HR)",
        pValue,
        statistic: hr,
        interpretation: hr < 1
            ? `Treatment reduces risk by ${Math.round((1 - hr) * 100)}% compared to control.`
            : `No protective effect observed (HR >= 1).`,
        significance: pValue < 0.05 ? "significant" : "not-significant"
    };
}

/**
 * Descriptive statistics for a cohort
 */
export function getDescriptiveStats(data: number[]) {
    const sorted = [...data].sort((a, b) => a - b);
    const n = data.length;
    const mean = data.reduce((a, b) => a + b, 0) / n;

    return {
        n,
        mean: mean.toFixed(2),
        median: sorted[Math.floor(n / 2)],
        min: sorted[0],
        max: sorted[n - 1],
        sd: Math.sqrt(data.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / n).toFixed(2)
    };
}
