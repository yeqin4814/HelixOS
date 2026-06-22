function normalizeRationale(input: string | undefined): string {
    if (!input) return ""
    return input.replace(/\s+/g, " ").trim()
}

function trimSentence(input: string, maxChars: number): string {
    if (input.length <= maxChars) return input.replace(/[.;:]$/, "")
    const clipped = input.slice(0, maxChars - 1)
    const lastSpace = clipped.lastIndexOf(" ")
    const base = (lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped).replace(/[.;:,]$/, "")
    return `${base}…`
}

/**
 * Creates a compact, query-aware autosuggest label for launcher chips.
 * Falls back to the static title when the router rationale is missing/noisy.
 */
export function buildSuggestionChipLabel(
    title: string,
    rationale?: string,
    maxRationaleChars = 40,
): string {
    const normalized = normalizeRationale(rationale)
    if (!normalized) return `Try ${title}`

    const lower = normalized.toLowerCase()
    if (
        lower.includes("router unavailable") ||
        lower === "fallback" ||
        lower.startsWith("defaulting to")
    ) {
        return `Try ${title}`
    }

    return `${title}: ${trimSentence(normalized, maxRationaleChars)}`
}
