import { describe, expect, it } from "vitest";

import {
    detectCodeSetMentions,
    extractCohortCriteria,
} from "@/lib/evidence-center/cohort-criteria-extractor";

describe("cohort criteria extractor", () => {
    it("prioritizes structured criteria and task hints", () => {
        const result = extractCohortCriteria({
            intentCriteria: [
                { label: "Adults aged 18+", class: "inclusion" },
                { label: "History of ESRD", class: "exclusion" },
            ],
            tasks: [
                { title: "Inclusion criteria", description: "A1c >= 7" },
                { title: "Exclusion", description: "Type 1 diabetes" },
            ],
            fallbackText: "",
        });

        expect(result.inclusion).toContain("Adults aged 18+");
        expect(result.inclusion).toContain("Inclusion criteria");
        expect(result.exclusion).toContain("History of ESRD");
        expect(result.exclusion).toContain("Exclusion");
        expect(result.method).toBe("structured");
    });

    it("falls back to heuristic extraction from free text", () => {
        const result = extractCohortCriteria({
            fallbackText:
                "Inclusion: adults with hypertension. Must have two visits. Exclusion: prior stroke. Must not have ESRD.",
        });

        expect(result.inclusion.length).toBeGreaterThan(0);
        expect(result.exclusion.length).toBeGreaterThan(0);
        expect(result.method).toBe("heuristic");
    });

    it("detects coding system mentions in text and tasks", () => {
        const mentions = detectCodeSetMentions("Use ICD-10 and SNOMED concepts", [
            { title: "Map to LOINC", description: "Add RxNorm meds and CPT procedures" },
        ]);

        expect(mentions).toEqual(["ICD", "SNOMED", "LOINC", "RxNorm", "CPT"]);
    });
});
