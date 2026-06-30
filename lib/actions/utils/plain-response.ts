export function safeJsonClone<T>(value: T): T {
    const seen = new WeakSet<object>();

    return JSON.parse(
        JSON.stringify(value, (_key, current) => {
            if (typeof current === "bigint") return current.toString();

            if (typeof current === "object" && current !== null) {
                if (seen.has(current as object)) return "[Circular]";
                seen.add(current as object);

                const ctorName = (current as any)?.constructor?.name;
                const isPlainObject = ctorName === "Object";
                const isArray = Array.isArray(current);

                // Convert class instances (e.g., LangChain AIMessage) to plain objects.
                if (!isPlainObject && !isArray) {
                    return { ...(current as Record<string, unknown>) };
                }
            }

            return current;
        }),
    ) as T;
}

function safeCloneOrFallback<T>(value: T, fallback: T): T {
    try {
        return safeJsonClone(value);
    } catch {
        return fallback;
    }
}

function safeRead<T>(getter: () => T, fallback: T): T {
    try {
        return getter();
    } catch {
        return fallback;
    }
}

export function toPlainAgentState(state: any) {
    if (!state || typeof state !== "object") return {};

    const candidate = {
        requestId: safeRead(() => state.requestId, undefined),
        request: safeRead(() => state.request, undefined),
        intent: safeRead(() => state.intent, undefined),
        plan: safeRead(() => state.plan, undefined),
        assets: safeRead(() => state.assets, []),
        scores: safeRead(() => state.scores, {}),
        results: safeRead(() => state.results, {}),
        toolResults: safeRead(() => state.toolResults, []),
        auditTrail: safeRead(() => state.auditTrail, []),
        finalResponse: safeRead(() => state.finalResponse, undefined),
        // Keep these for broader orchestrator compatibility where used.
        recommendations: safeRead(() => state.recommendations, []),
        citations: safeRead(() => state.citations, []),
        metadata: safeRead(() => state.metadata, {}),
    };

    try {
        return safeJsonClone(candidate);
    } catch {
        return {
            intent: typeof candidate.intent === "string" ? candidate.intent : "unknown",
            plan: safeCloneOrFallback(candidate.plan, undefined),
            assets: [],
            scores: {},
            results: {},
            toolResults: [],
            auditTrail: [],
            finalResponse: typeof candidate.finalResponse === "string" ? candidate.finalResponse : "",
            recommendations: [],
            citations: [],
            metadata: {},
        };
    }
}
