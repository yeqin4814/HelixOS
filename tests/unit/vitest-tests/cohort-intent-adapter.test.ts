import { describe, expect, it } from "vitest";

import { CohortIntentAdapter } from "@/lib/evidence-center/cohort-intent-adapter";

describe("cohort intent adapter", () => {
    it("adapts protocol artifact into canonical criteria and finalization signals", () => {
        const adapter = new CohortIntentAdapter({
            raw_preview: "Include ICD-10 E11.x. Exclusion: ESRD.",
            tasks: [{ title: "Inclusion", description: "A1c >= 7" }],
            cohort_intent: {
                payload: {
                    criteria: [{ label: "Adults aged 18+", class: "inclusion" }],
                    confidence: { overall: 0.83 },
                },
            },
        });

        const criteria = adapter.getCanonicalCriteria();

        expect(criteria.inclusion).toContain("Adults aged 18+");
        expect(criteria.inclusion).toContain("Inclusion");
        expect(adapter.getCodeSetMentions()).toContain("ICD");
        expect(adapter.getConfidenceScore()).toBe(0.83);
        expect(adapter.isReadyForFinalization(false)).toBe(true);
    });

    it("respects supplemental resolution when no code systems are found", () => {
        const adapter = new CohortIntentAdapter({
            description: "No terminology references yet.",
            tasks: [{ title: "Eligibility", description: "Adults only" }],
        });

        expect(adapter.getCodeSetMentions()).toEqual([]);
        expect(adapter.isReadyForFinalization(false)).toBe(false);
        expect(adapter.isReadyForFinalization(true)).toBe(true);
    });

    it("prefers cohort intent provenance source preview over truncated raw preview", () => {
        const adapter = new CohortIntentAdapter({
            raw_preview: "Truncated excerpt without terminology.",
            cohort_intent: {
                payload: {
                    provenance: {
                        sourcePreview: "Full extracted section includes ICD-10 E11.9 and SNOMED references.",
                    },
                },
            },
        });

        expect(adapter.getCodeSetMentions()).toEqual(expect.arrayContaining(["ICD", "SNOMED"]));
        expect(adapter.isReadyForFinalization(false)).toBe(true);
    });
});
