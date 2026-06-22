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
export type FleetStatus = "idle" | "loading" | "ready" | "error";

const DEMO_FLEET = [
    { id: 'quality-agent', name: 'Quality Agent', purpose: 'Quality monitoring', status: 'active', subAgentCount: 5, subAgents: [] },
    { id: 'policy-agent', name: 'Policy Agent', purpose: 'Policy governance', status: 'active', subAgentCount: 5, subAgents: [] },
    { id: 'access-agent', name: 'Access Agent', purpose: 'Access control', status: 'active', subAgentCount: 4, subAgents: [] },
    { id: 'kpi-agent', name: 'KPI Agent', purpose: 'KPI analytics', status: 'active', subAgentCount: 3, subAgents: [] },
    { id: 'search-agent', name: 'Search Agent', purpose: 'Semantic search', status: 'active', subAgentCount: 2, subAgents: [] },
    { id: 'evidence-agent', name: 'Evidence Agent', purpose: 'Evidence intelligence', status: 'active', subAgentCount: 2, subAgents: [] },
    { id: 'semantic-agent', name: 'Semantic Agent', purpose: 'Semantic orchestration', status: 'active', subAgentCount: 2, subAgents: [] }
];

function canUseLocalFleetFallback() {
    if (typeof window === "undefined") return false;
    const host = window.location.hostname;
    return process.env.NEXT_PUBLIC_DEMO_MODE === "true" || host === "localhost" || host === "127.0.0.1";
}

export function useMissionControl() {
    const [currentTime, setCurrentTime] = useState("");
    const [fleet, setFleet] = useState<any[]>([]);
    const [fleetStatus, setFleetStatus] = useState<FleetStatus>("idle");
    const [fleetError, setFleetError] = useState<string | null>(null);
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
        setFleetStatus("loading");
        setFleetError(null);
        try {
            const res = await fetch('/api/agents');
            if (!res.ok) {
                // Distinguish HTTP failures (e.g. 401 auth, 5xx server) from empty fleets.
                let detail = `HTTP ${res.status}`;
                try {
                    const errBody = await res.json();
                    if (errBody?.error) detail = `HTTP ${res.status}: ${errBody.error}`;
                } catch { /* non-JSON body */ }
                if ((res.status === 401 || res.status === 403) && canUseLocalFleetFallback()) {
                    // Local/demo environments should remain explorable even without session cookies.
                    setFleet(DEMO_FLEET.map((agent) => ({
                        ...agent,
                        status: Math.random() > 0.1 ? 'active' : 'warning'
                    })));
                    setFleetStatus("ready");
                    console.warn("Fleet API auth denied; using local demo fleet:", detail);
                    return;
                }

                setFleet([]);
                setFleetError(detail);
                setFleetStatus("error");
                console.error("Fleet fetch failed:", detail);
                return;
            }
            const data = await res.json();
            setFleet(data.agents?.map((a: any) => ({
                ...a,
                status: Math.random() > 0.1 ? 'active' : 'warning'
            })) || []);
            setFleetStatus("ready");
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setFleet([]);
            setFleetError(msg);
            setFleetStatus("error");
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
        fleetStatus,
        fleetError,
        isExecuting,
        executionLog,
        executeIntent,
        refreshFleet
    };
}
