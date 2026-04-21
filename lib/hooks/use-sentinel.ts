
import { useState } from "react";
import { runAgenticDQMAction } from "@/packages/core/agents/src/agentic-dqm/actions";
import { MOCK_INGESTION_PAYLOAD } from "@/packages/core/agents/src/agentic-dqm/data/mocks";

export function useSentinel() {
    const [isSentinelRunning, setIsSentinelRunning] = useState(false);
    const [scanResult, setScanResult] = useState<{ status: 'success' | 'error', message: string } | null>(null);

    const runSentinel = async () => {
        setIsSentinelRunning(true);
        setScanResult(null);
        const startTime = Date.now();
        try {
            // Simulate Ingestion Trigger
            const result = await runAgenticDQMAction({
                type: 'INGESTION',
                payload: {
                    metadata: MOCK_INGESTION_PAYLOAD
                }
            });

            // Ensure a minimum loading time of 800ms to avoid flicker and help E2E tests
            const elapsed = Date.now() - startTime;
            if (elapsed < 800) {
                await new Promise(resolve => setTimeout(resolve, 800 - elapsed));
            }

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
