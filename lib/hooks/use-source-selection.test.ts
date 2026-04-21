import { describe, it, expect } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { useSourceSelection } from "./use-source-selection"
import { COMPARISON_SOURCES } from "@/lib/data/comparison-data"

describe("useSourceSelection", () => {
    it("should initialize with the top N sources", () => {
        const { result } = renderHook(() => useSourceSelection(COMPARISON_SOURCES, 3))
        expect(result.current.selectedSourceIds).toHaveLength(3)
        expect(result.current.selectedSourceIds[0]).toBe(COMPARISON_SOURCES[0].id)
    })

    it("should toggle source selection", () => {
        const { result } = renderHook(() => useSourceSelection(COMPARISON_SOURCES, 3))
        const sourceIdToToggle = COMPARISON_SOURCES[2].id

        // Deselect
        act(() => {
            result.current.toggleSource(sourceIdToToggle)
        })
        expect(result.current.selectedSourceIds).not.toContain(sourceIdToToggle)
        expect(result.current.selectedSourceIds).toHaveLength(2)

        // Select back
        act(() => {
            result.current.toggleSource(sourceIdToToggle)
        })
        expect(result.current.selectedSourceIds).toContain(sourceIdToToggle)
        expect(result.current.selectedSourceIds).toHaveLength(3)
    })

    it("should enforce selection limit", () => {
        const { result } = renderHook(() => useSourceSelection(COMPARISON_SOURCES, 2))
        const sourceIdToSelect = COMPARISON_SOURCES[2].id

        act(() => {
            result.current.toggleSource(sourceIdToSelect)
        })

        // Should still be length 2 because it was initialized with 2 and limit is 2
        expect(result.current.selectedSourceIds).toHaveLength(2)
        expect(result.current.selectedSourceIds).not.toContain(sourceIdToSelect)
    })

    it("should prevent deselecting the last source", () => {
        const { result } = renderHook(() => useSourceSelection(COMPARISON_SOURCES, 1))
        const lastSourceId = COMPARISON_SOURCES[0].id

        act(() => {
            result.current.toggleSource(lastSourceId)
        })

        expect(result.current.selectedSourceIds).toHaveLength(1)
        expect(result.current.selectedSourceIds).toContain(lastSourceId)
    })
})
