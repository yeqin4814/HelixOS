import { describe, expect, it } from "vitest";

import { parseCodeListContent } from "@/lib/server/cohort-code-list";

describe("parseCodeListContent", () => {
    it("normalizes and deduplicates CSV codes", () => {
        const parsed = parseCodeListContent({
            fileName: "codes.csv",
            content: "code\n e11.9 \nE11.9\nI10\n",
        });

        expect(parsed.codes).toEqual(["CODE", "E11.9", "I10"]);
    });

    it("parses JSON array payload", () => {
        const parsed = parseCodeListContent({
            fileName: "codes.json",
            content: JSON.stringify(["e11.9", "i10"]),
        });

        expect(parsed.codes).toEqual(["E11.9", "I10"]);
        expect(parsed.diagnostics).toEqual([]);
    });

    it("returns diagnostics for invalid json", () => {
        const parsed = parseCodeListContent({
            fileName: "codes.json",
            content: "{not-valid-json}",
        });

        expect(parsed.codes).toEqual([]);
        expect(parsed.diagnostics).toContain("JSON_PARSE_FAILED");
        expect(parsed.diagnostics).toContain("NO_VALID_CODES");
    });
});
