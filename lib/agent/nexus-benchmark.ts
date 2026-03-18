/**
 * Nexus Benchmark Utility
 * 
 * Provides methods for measuring the performance and responsiveness of
 * the NeMo-Claw (Nexus) orchestration layer.
 */

import { NexusProvider } from "./nexus-provider";

export interface BenchmarkMetrics {
    provisionLatency: number; // End-to-end time (ms)
    proxyLatency?: number; // Estimated proxy overhead (ms)
    isSuccessful: boolean;
    timestamp: string;
}

export interface AggregatedStats {
    count: number;
    mean: number;
    p95: number;
    successRate: number;
}

export class NexusBenchmark {
    private provider: NexusProvider;
    private history: BenchmarkMetrics[] = [];

    constructor(config?: { useProxy?: boolean, mock?: boolean }) {
        this.provider = new NexusProvider(config);
    }

    /**
     * Run a single sandbox provision test.
     */
    async runSingleTest(blueprintId: string = "scientific-screener-v1"): Promise<BenchmarkMetrics> {
        const start = performance.now();
        let isSuccessful = false;
        
        try {
            await this.provider.provisionSandbox(blueprintId);
            isSuccessful = true;
        } catch (error) {
            console.error("[NexusBenchmark] Test failed:", error);
        }

        const end = performance.now();
        const metrics: BenchmarkMetrics = {
            provisionLatency: Math.floor(end - start),
            isSuccessful,
            timestamp: new Date().toISOString()
        };

        this.history.push(metrics);
        return metrics;
    }

    /**
     * Run multiple tests concurrently to check for throughput and responsiveness.
     */
    async runStressTest(blueprintId: string = "scientific-screener-v1", concurrency: number = 3): Promise<BenchmarkMetrics[]> {
        const tasks = Array.from({ length: concurrency }).map(() => this.runSingleTest(blueprintId));
        return Promise.all(tasks);
    }

    /**
     * Get aggregated statistics from the history.
     */
    getStats(): AggregatedStats {
        if (this.history.length === 0) return { count: 0, mean: 0, p95: 0, successRate: 0 };

        const latencies = this.history
            .filter(m => m.isSuccessful)
            .map(m => m.provisionLatency)
            .sort((a, b) => a - b);

        if (latencies.length === 0) return { count: this.history.length, mean: 0, p95: 0, successRate: 0 };

        const sum = latencies.reduce((a, b) => a + b, 0);
        const mean = Math.floor(sum / latencies.length);
        const p95Idx = Math.floor(latencies.length * 0.95);
        const p95 = latencies[p95Idx] || latencies[latencies.length - 1];

        const successes = this.history.filter(m => m.isSuccessful).length;
        const successRate = (successes / this.history.length) * 100;

        return {
            count: this.history.length,
            mean,
            p95,
            successRate: Math.floor(successRate)
        };
    }

    /**
     * Clear history.
     */
    clear() {
        this.history = [];
    }

    getHistory() {
        return [...this.history];
    }
}
