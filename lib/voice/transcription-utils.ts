/**
 * JARVIS Transcription Utilities
 * 
 * Logic for cleaning, correcting, and formatting speech-to-text results.
 * This separates domain-specific vocabulary from the core recognition hook.
 */

export const PHARMA_VOCAB_MAP: Record<string, string> = {
    "see do": "CDO",
    "see deals": "CDO",
    "c du": "CDO",
    "helix a": "Helix OS",
    "helix assay": "Helix OS",
    "helix os": "Helix OS",
    "helix oss": "Helix OS",
    "phi": "PHI",
    "hipaa": "HIPAA",
    "cdisc": "CDISC",
    "sdtm": "SDTM",
    "adam": "ADaM",
    "rwe": "RWE",
    "ehr": "EHR",
    "oncology": "Oncology",
    "miruna": "Miruna",
    "jarvis": "JARVIS",
    "hey jarvis": "JARVIS,",
    "jarvis please": "JARVIS, please",
    "p i i": "PII",
    "data economics": "Data Economics",
    "evidence gap": "Evidence Gap",
}

/**
 * Clean transcript by removing redundant wake words or stuttering starts.
 */
export function cleanTranscript(text: string): string {
    // Remove redundant leading wake words if multiple "JARVIS," or "hey JARVIS" appear at start
    return text.replace(/^((hey\s+)?JARVIS[,!\?\s]*)+/i, "JARVIS, ")
}

/**
 * Correct common transcription errors using the domain vocabulary map.
 */
export function correctTranscription(text: string, customMap: Record<string, string> = PHARMA_VOCAB_MAP): string {
    let corrected = text
    Object.entries(customMap).forEach(([wrong, right]) => {
        const regex = new RegExp(`\\b${wrong}\\b`, "gi")
        corrected = corrected.replace(regex, right)
    })
    return corrected
}

/**
 * Identify if a transcript is a direct interaction with JARVIS (Wake Word detection)
 */
export function containsWakeWord(text: string): boolean {
    return /^((hey\s+)?JARVIS)/i.test(text.trim())
}
