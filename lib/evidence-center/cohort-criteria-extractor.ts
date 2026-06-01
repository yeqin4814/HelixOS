export type CohortTask = {
    title?: string;
    description?: string;
};

export type IntentCriterion = {
    label?: string;
    class?: string;
};

export type CohortCriteriaExtractionInput = {
    tasks?: CohortTask[];
    fallbackText: string;
    intentCriteria?: IntentCriterion[];
};

export type CohortCriteriaExtractionResult = {
    inclusion: string[];
    exclusion: string[];
    method: "structured" | "heuristic";
};

export function extractCohortCriteria(
    input: CohortCriteriaExtractionInput
): CohortCriteriaExtractionResult {
    const inclusion: string[] = [];
    const exclusion: string[] = [];

    for (const criterion of input.intentCriteria || []) {
        const label = (criterion?.label || "").trim();
        if (!label) continue;

        const criterionClass = (criterion?.class || "").toLowerCase();
        if (criterionClass === "inclusion") {
            inclusion.push(label);
            continue;
        }
        if (criterionClass === "exclusion") {
            exclusion.push(label);
        }
    }

    for (const task of input.tasks || []) {
        const title = (task.title || "").trim();
        const description = (task.description || "").trim();
        const combined = `${title} ${description}`.toLowerCase();

        if (!combined) continue;

        if (combined.includes("inclusion") || combined.includes("eligible") || combined.includes("includ")) {
            inclusion.push(title || description);
            continue;
        }

        if (combined.includes("exclusion") || combined.includes("exclude") || combined.includes("ineligible")) {
            exclusion.push(title || description);
        }
    }

    const lines = input.fallbackText
        .split(/[\n\.]/)
        .map((line) => line.trim())
        .filter(Boolean);

    if (!inclusion.length) {
        inclusion.push(...lines.filter((line) => /inclusion|eligible|must have|required/i.test(line)).slice(0, 5));
    }

    if (!exclusion.length) {
        exclusion.push(...lines.filter((line) => /exclusion|exclude|must not|history of/i.test(line)).slice(0, 5));
    }

    const usedStructuredSource = Boolean((input.intentCriteria || []).length || (input.tasks || []).length);
    return {
        inclusion,
        exclusion,
        method: usedStructuredSource ? "structured" : "heuristic",
    };
}

export function detectCodeSetMentions(text: string, tasks?: CohortTask[]): string[] {
    const source = `${text} ${(tasks || [])
        .map((task) => `${task.title || ""} ${task.description || ""}`)
        .join(" ")}`;

    const patterns = [
        { label: "ICD", regex: /\bICD(?:-10|-9)?\b/i },
        { label: "SNOMED", regex: /\bSNOMED\b/i },
        { label: "LOINC", regex: /\bLOINC\b/i },
        { label: "RxNorm", regex: /\bRxNorm\b/i },
        { label: "CPT", regex: /\bCPT\b/i },
    ];

    return patterns.filter((entry) => entry.regex.test(source)).map((entry) => entry.label);
}
