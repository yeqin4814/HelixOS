"use client"

import { useState, useMemo } from "react"
import { DataSourceComparison } from "@/lib/data/comparison-data"
import { SourceId } from "@/lib/domain/comparison-values"

export function useSourceSelection(allSources: DataSourceComparison[], initialLimit = 3) {
    // Map initial IDs to Value Objects
    const [selectedIds, setSelectedIds] = useState<SourceId[]>(
        allSources.slice(0, initialLimit).map(s => new SourceId(s.id))
    )

    const selectedSources = useMemo(() => {
        const rawIds = selectedIds.map(id => id.getValue())
        return allSources.filter(s => rawIds.includes(s.id))
    }, [allSources, selectedIds])

    const toggleSource = (sourceIdStr: string) => {
        const toggleId = new SourceId(sourceIdStr)

        setSelectedIds(current => {
            const exists = current.some(id => id.equals(toggleId))

            if (exists) {
                // Remove if not the last one
                if (current.length > 1) {
                    return current.filter(id => !id.equals(toggleId))
                }
                return current
            } else {
                // Add if limit not reached
                if (current.length < initialLimit) {
                    return [...current, toggleId]
                }
                return current
            }
        })
    }

    const isSelected = (id: string) => {
        const target = new SourceId(id)
        return selectedIds.some(sid => sid.equals(target))
    }

    return {
        selectedSourceIds: selectedIds.map(id => id.getValue()),
        selectedSources,
        toggleSource,
        isSelected,
        selectionLimit: initialLimit
    }
}
