/**
 * Agent Lightning Telemetry Bridge (TS -> Python)
 * Instruments the Scientific Research Squad with RL tracing.
 */

const LIGHTNING_URL = process.env.AGENT_LIGHTNING_URL || "http://localhost:8000";

export interface LightningSpan {
    agent_id: string;
    trace_id: string;
    span_id: string;
    parent_id?: string;
    prompt: string;
    response?: string;
    reward?: number;
    metadata?: Record<string, any>;
}

/**
 * Emits an agent trace span to the Agent Lightning Bridge.
 */
export async function emitLightningSpan(span: LightningSpan) {
    try {
        console.log(`[LIGHTNING-TS] Emitting span: ${span.span_id} (Trace: ${span.trace_id})`);
        
        // Non-blocking fire-and-forget (mostly)
        fetch(`${LIGHTNING_URL}/emit/span`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(span)
        }).catch(err => {
            console.error("[LIGHTNING-TS] Non-blocking bridge error:", err);
        });
        
        return true;
    } catch (error) {
        console.error("[LIGHTNING-TS] Critical bridge error:", error);
        return false;
    }
}

/**
 * Records a result (reward) for a specific research trace.
 * This can come from In Silico simulation scores or PICO consistency checks.
 */
export async function emitLightningReward(trace_id: string, score: number, reason: string) {
    try {
        console.log(`[LIGHTNING-TS] Emitting reward for ${trace_id}: ${score} | Reason: ${reason}`);
        
        fetch(`${LIGHTNING_URL}/emit/reward`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ trace_id, score, reason })
        }).catch(err => {
            console.warn("[LIGHTNING-TS] Non-blocking reward error:", err);
        });
        
    } catch (error) {
        console.error("[LIGHTNING-TS] Reward error:", error);
    }
}

/**
 * Utility to generate a stable Trace ID for a research session.
 */
export function generateTraceId(context?: string) {
    const ts = Date.now().toString(36);
    const rand = Math.random().toString(36).substring(2, 7);
    return `${context ? context + '-' : ''}${ts}-${rand}`;
}
