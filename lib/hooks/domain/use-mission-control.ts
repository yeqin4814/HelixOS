import { useState, useEffect, useCallback } from "react";

/**
 * useMissionControl — Consolidated Observation Hook (Phase 5)
 * 
 * Centralizes infrastructure logic for the Command Center:
 * - Fleet status polling & status simulation.
 * - System clock synchronization.
 * - Agent execution & narrative feeding.
 * 
 * Satisfies F12 by removing "Fat Component" side-effects from the UI layer.
 */
export function useMissionControl() {
    const [currentTime, setCurrentTime] = useState("");
    const [fleet, setFleet] = useState<any[]>([]);
    const [isExecuting, setIsExecuting] = useState(false);
    const [executionLog, setExecutionLog] = useState<any[]>([
        {
            agent: "System",
            action: "Global Cognitive Substrate initialized. Semantic Agent Framework active.",
            time: "08:00 AM"
        }
    ]);

    // System Clock (Synchronized)
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            setCurrentTime(now.toLocaleString("en-US", { timeStyle: "medium", dateStyle: "short" }) + " SYS-TIME");
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Fleet Observation
    const refreshFleet = useCallback(async () => {
        try {
            const res = await fetch('/api/agents');
            const data = await res.json();
            setFleet(data.agents?.map((a: any) => ({
                ...a,
                status: Math.random() > 0.1 ? 'active' : 'warning'
            })) || []);
        } catch (e) {
            console.error("Fleet fetch error:", e);
        }
    }, []);

    useEffect(() => {
        refreshFleet();
    }, [refreshFleet]);

    // Agent Execution
    const executeIntent = async (intent: string, agentId: string = 'quality-agent') => {
        if (!intent.trim() || isExecuting) return;

        setIsExecuting(true);
        try {
            const response = await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ agentId, message: intent })
            });

            const data = await response.json();

            setExecutionLog(prev => [
                {
                    agent: agentId.split('-')[0].toUpperCase(),
                    action: data.response || "Task integrated into mission plan.",
                    time: "JUST NOW",
                    highlight: true
                },
                ...prev
            ]);
            return true;
        } catch (error) {
            console.error("Execution error:", error);
            return false;
        } finally {
            setIsExecuting(false);
        }
    };

    return {
        currentTime,
        fleet,
        isExecuting,
        executionLog,
        executeIntent,
        refreshFleet
    };
}
