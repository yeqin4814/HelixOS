export interface SyntheticMetric {
    column: string;
    originalDistribution: number[];
    syntheticDistribution: number[];
    fidelityScore: number;
}

export interface SyntheticDataRecord {
    id: string;
    [key: string]: string | number;
}

export const MOCK_SYNTHETIC_DATA: {
    datasetId: string;
    fidelityScore: number;
    privacyScore: number;
    metrics: SyntheticMetric[];
    records: SyntheticDataRecord[];
} = {
    datasetId: "ds-oncology-01",
    fidelityScore: 98.4,
    privacyScore: 99.9, // 100% means zero re-identification risk
    metrics: [
        {
            column: "age",
            originalDistribution: [12, 15, 25, 30, 18], // Simplified for a generic chart
            syntheticDistribution: [11, 16, 24, 29, 20],
            fidelityScore: 97.2
        },
        {
            column: "tumor_size",
            originalDistribution: [5, 22, 45, 18, 10],
            syntheticDistribution: [6, 21, 46, 17, 10],
            fidelityScore: 98.8
        },
        {
            column: "treatment_duration",
            originalDistribution: [30, 40, 20, 5, 5],
            syntheticDistribution: [29, 42, 19, 6, 4],
            fidelityScore: 99.1
        }
    ],
    records: [
        { id: "synth-001", patient_id: "SYN-A89F", age: 54, tumor_size: 2.4, treatment_duration: 120, outcome: "Responder" },
        { id: "synth-002", patient_id: "SYN-B21D", age: 62, tumor_size: 1.8, treatment_duration: 90, outcome: "Partial Responder" },
        { id: "synth-003", patient_id: "SYN-C77E", age: 41, tumor_size: 4.1, treatment_duration: 180, outcome: "Non-Responder" },
        { id: "synth-004", patient_id: "SYN-D33A", age: 68, tumor_size: 3.2, treatment_duration: 60, outcome: "Responder" },
        { id: "synth-005", patient_id: "SYN-E99B", age: 55, tumor_size: 2.1, treatment_duration: 150, outcome: "Partial Responder" },
        { id: "synth-006", patient_id: "SYN-F11C", age: 71, tumor_size: 5.5, treatment_duration: 45, outcome: "Non-Responder" },
        { id: "synth-007", patient_id: "SYN-G44F", age: 48, tumor_size: 1.5, treatment_duration: 210, outcome: "Responder" },
    ]
}
