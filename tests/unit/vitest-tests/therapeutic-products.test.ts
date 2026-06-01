import { describe, expect, it } from "vitest";

import {
    getProductsForTherapeuticArea,
    isValidTaProductPair,
    productSchema,
    THERAPEUTIC_AREAS,
    THERAPEUTIC_PRODUCT_CATALOG,
    therapeuticAreaSchema,
} from "@/lib/config/therapeutic-products";

describe("therapeutic products catalog", () => {
    it("exposes expected areas and products", () => {
        expect(THERAPEUTIC_AREAS).toEqual([
            "Oncology",
            "Immunology",
            "Cardiometabolic",
            "Virology",
        ]);

        expect(THERAPEUTIC_PRODUCT_CATALOG.Oncology).toContain("Daratumumab");
        expect(THERAPEUTIC_PRODUCT_CATALOG.Cardiometabolic).toContain("Baxtrostat");
    });

    it("returns products for a valid therapeutic area", () => {
        expect(getProductsForTherapeuticArea("Oncology")).toEqual(["Daratumumab", "Nivolumab"]);
        expect(getProductsForTherapeuticArea("unknown")).toBeUndefined();
    });

    it("validates TA-product pair membership", () => {
        expect(isValidTaProductPair("Oncology", "Daratumumab")).toBe(true);
        expect(isValidTaProductPair("Oncology", "Dupilumab")).toBe(false);
        expect(isValidTaProductPair("unknown", "Dupilumab")).toBe(false);
    });

    it("schema validation accepts only supported values", () => {
        expect(therapeuticAreaSchema.safeParse("Oncology").success).toBe(true);
        expect(therapeuticAreaSchema.safeParse("Neurology").success).toBe(false);

        expect(productSchema.safeParse("Dupilumab").success).toBe(true);
        expect(productSchema.safeParse("UnknownProduct").success).toBe(false);
    });
});
