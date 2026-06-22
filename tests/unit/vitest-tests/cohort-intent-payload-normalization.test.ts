import { describe, expect, it } from "vitest";

import { buildCohortIntentPayload } from "@/lib/server/cohort-library-intent";

describe("buildCohortIntentPayload normalization", () => {
    it("filters noisy section labels and keeps meaningful eligibility criteria", () => {
        const payload = buildCohortIntentPayload({
            protocolId: "p-100",
            protocolTitle: "Protocol 100",
            tasks: [
                { title: "Inclusion Criteria", description: "Age >= 18 years" },
                { title: "Exclusion Criteria", description: "Active renal failure" },
                { title: "Table of Contents", description: "......" },
            ],
            sourcePreview: [
                "Patient Inclusion & Exclusion Criteria for Primary Cohort",
                "Inclusion Criteria",
                "Error! Bookmark not defined.",
                "- 1) Adults with T2DM diagnosis in prior 12 months",
                "Exclusion Criteria",
                "| malformed | row |",
                "2) Prior exposure to biologic therapy",
            ].join("\n"),
        });

        const labels = payload.criteria.map((criterion) => criterion.label);

        expect(labels).toContain("Age >= 18 years");
        expect(labels).toContain("Active renal failure");
        expect(labels).toContain("Adults with T2DM diagnosis in prior 12 months");
        expect(labels).toContain("Prior exposure to biologic therapy");
        expect(labels).not.toContain("Inclusion Criteria");
        expect(labels).not.toContain("Exclusion Criteria");
        expect(labels).not.toContain("Table of Contents");
    });

    it("prioritizes criteria near the primary cohort section marker", () => {
        const distantIntro = new Array(120).fill("filler text before section").join("\n");
        const farGap = new Array(80).fill("irrelevant bridge text").join(" ");
        const sourcePreview = [
            distantIntro,
            "Inclusion Criteria",
            "History of stroke",
            farGap,
            "Patient Inclusion & Exclusion Criteria for Primary Cohort",
            "Inclusion Criteria",
            "HbA1c between 7 and 10 percent",
            "Exclusion Criteria",
            "Current dialysis treatment",
            "Study Design",
            "Randomized open-label extension",
        ].join("\n");

        const payload = buildCohortIntentPayload({
            protocolId: "p-101",
            protocolTitle: "Protocol 101",
            sourcePreview,
        });

        const labels = payload.criteria.map((criterion) => criterion.label);

        expect(labels).toContain("HbA1c between 7 and 10 percent");
        expect(labels).toContain("Current dialysis treatment");
        expect(labels).not.toContain("History of stroke");
        expect(payload.provenance.sourcePreview).toContain("Patient Inclusion & Exclusion Criteria for Primary Cohort");
    });

    it("returns unresolved issue and conservative confidence when no criteria extracted", () => {
        const payload = buildCohortIntentPayload({
            protocolId: "p-102",
            protocolTitle: "Protocol 102",
            sourcePreview: "No explicit eligibility content here.",
        });

        expect(payload.criteria).toEqual([]);
        expect(payload.unresolvedIssues).toContain("No structured eligibility criteria extracted.");
        expect(payload.confidence.criteriaCoverage).toBe(0.4);
        expect(payload.confidence.overall).toBe(0.5);
    });

    it("preserves optional section classification metadata", () => {
        const payload = buildCohortIntentPayload({
            protocolId: "p-103",
            protocolTitle: "Protocol 103",
            sourcePreview: "Patient Inclusion & Exclusion Criteria for Primary Cohort\nInclusion Criteria\nAdults aged 18+",
            sectionClassification: {
                method: "paddleocr_vl",
                found: true,
                start_page: 3,
                end_page: 6,
                confidence: 0.91,
                reasoning: "Matched inclusion heading and eligibility markers",
            },
        });

        expect(payload.sectionClassification).toEqual(
            expect.objectContaining({
                method: "paddleocr_vl",
                found: true,
                start_page: 3,
                end_page: 6,
                confidence: 0.91,
            })
        );
    });
});
