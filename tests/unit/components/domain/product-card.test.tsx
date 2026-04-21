import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ProductCard } from "@/components/features/product-card"
import type { DataProduct } from "@/lib/types/marketplace"

const baseProduct: DataProduct = {
    id: "prod-1",
    title: "Clinical Signals",
    domain: "clinical",
    description: "Clinical evidence product",
    tier: "Gold",
    useCases: ["Exploration"],
    sourceCount: 3,
    certified: true,
    accessStatus: "None",
}

describe("ProductCard", () => {
    it("shows a formatted last updated date when metadata is available", () => {
        render(
            <ProductCard
                product={{ ...baseProduct, lastUpdated: "2026-03-20T12:30:00Z" }}
            />
        )

        expect(screen.getByText("Updated Mar 20, 2026")).toBeTruthy()
    })

    it("falls back to a friendly label when no last updated value exists", () => {
        render(<ProductCard product={baseProduct} />)

        expect(screen.getByText("Recently updated")).toBeTruthy()
    })
})
