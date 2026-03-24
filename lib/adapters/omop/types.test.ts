import { describe, it, expect } from "vitest";
import { 
    type GroundedMappingResult, 
    type StagingStats, 
    type DemographicRecord 
} from "../omopConverter";

describe("OMOP Type Contracts and Re-exports", () => {
    it("should allow creating objects conforming to the GroundedMappingResult interface from the main entrypoint", () => {
        const mockResult: GroundedMappingResult = {
            source_value: "C42.1",
            proposed_concept_id: 40481087,
            proposed_concept_name: "Metastatic malignant neoplasm to bone marrow",
            domain_id: "Condition",
            confidence_score: 0.95,
            llm_rationale: "Direct icd10 mapping verified",
            model_version: "Helix_v1"
        };
        
        expect(mockResult.source_value).toBe("C42.1");
        expect(mockResult.domain_id).toBe("Condition");
        expect(mockResult.confidence_score).toBe(0.95);
    });

    it("should allow creating objects conforming to StagingStats", () => {
        const stats: StagingStats = {
            tableName: "clinical_source",
            rowCount: 100,
            columns: ["patient_id", "date", "code"],
            sampleData: [{ patient_id: "P1", date: "2024-01-01", code: "A01" }]
        };
        
        expect(stats.tableName).toBe("clinical_source");
        expect(stats.rowCount).toBe(100);
        expect(stats.columns).toHaveLength(3);
    });

    it("should allow creating DemographicRecord with required clinical fields", () => {
        const record: DemographicRecord = {
            gender_concept_id: 8532, // Female
            year_of_birth: 1985,
            race_concept_id: 0,
            ethnicity_concept_id: 0,
            confidence: 0.88,
            rationale: "Extracted from birth date field in note"
        };
        
        expect(record.gender_concept_id).toBe(8532);
        expect(record.year_of_birth).toBe(1985);
        expect(record.confidence).toBe(0.88);
    });
});
