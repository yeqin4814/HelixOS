"use server"

import { isLangfuseConfigured } from "@/packages/core/agents/src/observability/langfuse-bridge";
import { fetchLangfuse } from "./observability-helpers";

export async function getTracesAction(limit = 20) {
    if (!isLangfuseConfigured()) {
        return { success: false, error: "Langfuse not configured", data: null };
    }

    const result = await fetchLangfuse<{ data: any[] }>(`/api/public/traces?limit=${limit}`, { revalidate: 30 });
    if (result.error) {
        console.error("Failed to fetch traces:", result.error);
        return { success: false, error: result.error, data: null };
    }

    return { success: true, data: result.data?.data || [] };
}

export async function getTraceDetailsAction(traceId: string) {
    if (!isLangfuseConfigured()) {
        return { success: false, error: "Langfuse not configured", data: null };
    }

    const result = await fetchLangfuse<any>(`/api/public/traces/${traceId}`);
    if (result.error) {
        console.error(`Failed to fetch trace details for ${traceId}:`, result.error);
        return { success: false, error: result.error, data: null };
    }

    return { success: true, data: result.data };
}

export async function getObservabilityStatsAction() {
    if (!isLangfuseConfigured()) {
        return { success: false, error: "Langfuse not configured", data: null };
    }

    const result = await fetchLangfuse<any>(`/api/public/metrics/usage`, { revalidate: 60 });
    if (result.error) {
        return { success: false, error: result.error, data: null };
    }

    return { success: true, data: result.data };
}

export async function getEvaluationMetricsAction() {
    if (!isLangfuseConfigured()) {
        return { success: false, error: "Langfuse not configured", data: null };
    }

    const result = await fetchLangfuse<{ data: any[] }>(`/api/public/scores?limit=100`);
    if (result.error) {
        return { success: false, error: result.error, data: null };
    }

    const scores = result.data?.data || [];

    const metrics = ['relevance', 'faithfulness', 'accuracy', 'judge_quality'];
    const aggregated = metrics.map(m => {
        const matching = scores.filter((s: any) => s.name.toLowerCase().includes(m));
        const avg = matching.length > 0
            ? matching.reduce((acc: number, curr: any) => acc + curr.value, 0) / matching.length
            : null;

        return {
            name: m.charAt(0).toUpperCase() + m.slice(1),
            score: avg,
            count: matching.length
        };
    });

    return { success: true, data: aggregated };
}

export async function getLatestEvaluatedTracesAction(limit = 5) {
    if (!isLangfuseConfigured()) {
        return { success: false, error: "Langfuse not configured", data: null };
    }

    const result = await fetchLangfuse<{ data: any[] }>(`/api/public/traces?limit=${limit}`);
    if (result.error) {
        return { success: false, error: result.error, data: null };
    }

    return { success: true, data: result.data?.data || [] };
}

export async function getGuardrailViolationsAction(limit = 10) {
    if (!isLangfuseConfigured()) {
        return { success: false, error: "Langfuse not configured", data: null };
    }

    const result = await fetchLangfuse<{ data: any[] }>(`/api/public/scores?limit=100`);
    if (result.error) {
        console.error("Guardrail fetch failed:", result.error);
        return { success: false, error: result.error, data: null };
    }

    const allScores = result.data?.data || [];

    const violations = allScores
        .filter((s: any) =>
            (s.name.includes('guardrail_pass') && s.value < 1) ||
            (s.name.includes('governance_risk') && s.value < 0.7)
        )
        .slice(0, limit)
        .map((v: any) => ({
            id: v.id,
            traceId: v.traceId,
            ruleName: v.name.split(':').pop() || "Security Baseline",
            severity: v.value <= 0.3 ? "CRITICAL" : v.value <= 0.6 ? "HIGH" : "MEDIUM",
            message: v.comment || "Automated safety block triggered",
            timestamp: v.createdAt,
        }));

    return { success: true, data: violations };
}

export async function getCostAnalyticsAction() {
    if (!isLangfuseConfigured()) {
        return { success: false, error: "Langfuse not configured", data: null };
    }

    const result = await fetchLangfuse<{ data: any[] }>(`/api/public/metrics/usage?limit=7`);
    if (result.error) {
        console.error("Cost analytics failed:", result.error);
        return { success: false, error: result.error, data: null };
    }

    const usage = result.data?.data || [];

    const mapped = usage.map((day: any) => ({
        date: day.date,
        totalCost: day.totalCost || (day.totalTokens * 0.0000015),
        inputTokens: day.inputTokens,
        outputTokens: day.outputTokens
    }));

    return { success: true, data: mapped };
}
