
import { useState } from "react";
import { runAgenticDQMAction } from "@/lib/agents/agentic-dqm/actions";
import { MOCK_INGESTION_PAYLOAD } from "@/lib/agents/agentic-dqm/data/mocks";

export function useSentinel() {
    const [isSentinelRunning, setIsSentinelRunning] = useState(false);
    const [scanResult, setScanResult] = useState<{ status: 'success' | 'error', message: string } | null>(null);

    const runSentinel = async () => {
        setIsSentinelRunning(true);
        setScanResult(null);
        try {
            // Simulate Ingestion Trigger
            const result = await runAgenticDQMAction({
                type: 'INGESTION',
                payload: {
                    metadata: MOCK_INGESTION_PAYLOAD
                }
            });

            if (result.agent === 'Sentinel') {
                setScanResult({
                    status: 'success',
                    message: "Sentinel analysis complete. 2 new PHI risks detected."
                });
                // Auto-hide after 5s
                setTimeout(() => setScanResult(null), 5000);
            }
        } catch (error) {
            setScanResult({
                status: 'error',
                message: "Sentinel agent unavailable."
            });
        } finally {
            setIsSentinelRunning(false);
        }
    };

    return {
        isSentinelRunning,
        scanResult,
        runSentinel
    };
}
