"use client"

import { useEffect, useRef } from "react"
import { llmWarmerService } from "@/lib/services/llm-warmer"

/**
 * Background Warmer Component
 * 
 * Periodically pings the most critical LLM models to maintain GPU residency
 * while the application is in an active session.
 */
export function BackgroundWarmer() {
    const isWarmedRef = useRef(false);

    useEffect(() => {
        // 0. Check if heartbeats are disabled (used for E2E testing stability)
        if (typeof window !== 'undefined' && localStorage.getItem('HELIX_DISABLE_HEARTBEAT') === 'true') {
            console.log("[Helix-OS] LLM Residency Heartbeat disabled via flag.");
            return;
        }

        // 1. Immediate Warm-up on session start (initialization) - deferred to idle
        if (!isWarmedRef.current) {
            const warm = () => {
                console.log("[Helix-OS] Booting LLM Residency Heartbeat...");
                llmWarmerService.warmAll();
                isWarmedRef.current = true;
            };

            if ('requestIdleCallback' in window) {
                (window as any).requestIdleCallback(warm);
            } else {
                setTimeout(warm, 1000); // Fallback
            }
        }

        // 2. Periodic residency refresh every 10 minutes
        const interval = setInterval(() => {
            console.log("[Helix-OS] Refreshing LLM Cluster Residency (10-minute heartbeat)...");
            llmWarmerService.warmAll();
        }, 10 * 60 * 1000);

        return () => {
            clearInterval(interval);
        };
    }, []);

    // This is a logic-only component that doesn't render anything
    return null;
}
