/**
 * MOCK_SYNTHETIC_DATA — High-fidelity synthetic patient data fixtures.
 * Used for the Marketplace Synthetic Twin Playground.
 */
export const MOCK_SYNTHETIC_DATA = {
    fidelityScore: 96.4,
    privacyScore: 99.9,
    records: [
        { id: "1", patient_id: "SYN-PA-9021", age: 45, tumor_size: 2.1, treatment_duration: 120, outcome: "Responder" },
        { id: "2", patient_id: "SYN-PA-1102", age: 62, tumor_size: 4.8, treatment_duration: 90, outcome: "Non-Responder" },
        { id: "3", patient_id: "SYN-PA-4423", age: 54, tumor_size: 1.5, treatment_duration: 210, outcome: "Partial Responder" },
        { id: "4", patient_id: "SYN-PA-0091", age: 39, tumor_size: 3.2, treatment_duration: 150, outcome: "Responder" },
        { id: "5", patient_id: "SYN-PA-5561", age: 71, tumor_size: 5.1, treatment_duration: 60, outcome: "Non-Responder" },
        { id: "6", patient_id: "SYN-PA-1283", age: 58, tumor_size: 2.9, treatment_duration: 180, outcome: "Responder" },
        { id: "7", patient_id: "SYN-PA-3321", age: 49, tumor_size: 3.5, treatment_duration: 110, outcome: "Partial Responder" },
        { id: "8", patient_id: "SYN-PA-7712", age: 65, tumor_size: 1.2, treatment_duration: 240, outcome: "Responder" },
        { id: "9", patient_id: "SYN-PA-1002", age: 41, tumor_size: 4.2, treatment_duration: 45, outcome: "Non-Responder" },
        { id: "10", patient_id: "SYN-PA-9931", age: 52, tumor_size: 2.4, treatment_duration: 155, outcome: "Responder" },
    ],
    metrics: [
        {
            column: "age",
            fidelityScore: 98.2,
            syntheticDistribution: [10, 20, 40, 20, 10],
            originalDistribution: [11, 19, 42, 18, 10]
        },
        {
            column: "tumor_size",
            fidelityScore: 94.5,
            syntheticDistribution: [15, 25, 30, 20, 10],
            originalDistribution: [14, 26, 31, 19, 10]
        },
        {
            column: "outcome",
            fidelityScore: 97.1,
            syntheticDistribution: [40, 30, 30],
            originalDistribution: [39, 31, 30]
        }
    ]
};
