import { beforeEach, describe, expect, it, vi } from "vitest"

import { fetchMarketplaceAssets } from "./catalog-service"

describe("Marketplace Catalog Service", () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it("uses an explicit marketplace search query instead of the broad proxy default", async () => {
        const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
            ok: true,
            json: () =>
                Promise.resolve({
                    hits: {
                        hits: [
                            {
                                _source: {
                                    id: "om-1",
                                    name: "patient_registry",
                                    displayName: "Patient Registry",
                                    description: "Longitudinal registry",
                                    domain: { displayName: "Clinical" },
                                    owner: { displayName: "Data Steward" },
                                    columns: [],
                                },
                            },
                        ],
                    },
                }),
        } as Response)

        const assets = await fetchMarketplaceAssets()

        expect(fetchSpy).toHaveBeenCalledWith(
            "/api/marketplace/metadata?index=table_search_index&path=search/query?q=fullyQualifiedName%3AHelixMarketplace.*&size=100"
        )
        expect(assets.some((asset) => asset.id === "om-1")).toBe(true)
    })
})
