import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load environment from .env.local for Blackwell access
const envLocalPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath });
}
dotenv.config();

// Ensure Blackwell overrides are active locally
process.env.LLM_PROVIDER = 'ollama';
// process.env.OLLAMA_BASE_URL = 'http://100.102.193.58:11434/v1'; // Legacy Direct IP
process.env.OLLAMA_BASE_URL = 'https://ollama.clinivisa.com/v1'; // Stable Production Gateway

import { accessPlatformOrchestrator } from '../lib/agents/access/access-orchestrator';
import { qualityPlatformOrchestrator } from '../lib/agents/quality/quality-orchestrator';
import { marketplacePlatformOrchestrator } from '../lib/agents/marketplace/marketplace-orchestrator';
import { evidencePlatformOrchestrator } from '../lib/agents/evidence-orchestrator';
import { kpiPlatformOrchestrator } from '../lib/agents/kpi/kpi-orchestrator';

/**
 * HELIX AGENT FLEET BENCHMARK - BLACKWELL REASONING ENGINE
 * -------------------------------------------------------
 * Targets: Gemma-4 (26B MoE) & Qwen-3.6-35B (unsloth)
 */

interface BenchResult {
    agent: string;
    duration: number;
    tokens: number;
    tps: number;
    status: 'PASS' | 'FAIL';
    response: string;
}

async function benchmarkAgent(agent: any, query: string, label: string): Promise<BenchResult> {
    console.log(`\n🔍 [BENCH] Testing ${label}...`);
    const start = Date.now();
    try {
        const result = await agent.generateText(query, `bench-${Date.now()}`);
        const duration = (Date.now() - start) / 1000;
        
        // Extract token usage if available in telemetry or state
        let tokens = 0;
        if (result.state?.telemetry?.tokenUsage) {
            tokens = result.state.telemetry.tokenUsage;
        } else if (result.state?.messages) {
            // Estimate tokens if not explicitly provided (1 word ~= 1.3 tokens)
            const text = result.text || "";
            tokens = Math.ceil(text.split(/\s+/).length * 1.3);
        }

        const tps = tokens / (duration > 0 ? duration : 1);

        console.log(`✅ ${label} COMPLETED in ${duration.toFixed(2)}s [~${tps.toFixed(1)} TPS]`);
        return {
            agent: label,
            duration,
            tokens,
            tps,
            status: 'PASS',
            response: result.text?.substring(0, 100) || ""
        };
    } catch (error: any) {
        console.error(`❌ ${label} FAILED: ${error.message}`);
        return {
            agent: label,
            duration: (Date.now() - start) / 1000,
            tokens: 0,
            tps: 0,
            status: 'FAIL',
            response: error.message
        };
    }
}

async function runFleetBenchmark() {
    console.log('========================================================');
    console.log('🚀 HELIX AGENT FLEET PERFORMANCE AUDIT (BLACKWELL)');
    console.log(`📡 ENDPOINT: ${process.env.OLLAMA_BASE_URL}`);
    console.log(`🤖 FAST TIER: ${process.env.OLLAMA_FAST_MODEL || 'gemma-4'}`);
    console.log(`🧠 RESONING TIER: ${process.env.OLLAMA_REASONING_MODEL || 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M'}`);
    console.log('========================================================');

    const fleet = [
        { agent: accessPlatformOrchestrator, query: "Check if user 'nan' has access to the oncology data product in workspace alpha.", label: "Access Agent" },
        { agent: qualityPlatformOrchestrator, query: "Run a quality audit on the table 'PATIENT_ENCOUNTERS'. Report any anomalies.", label: "Quality Agent" },
        { agent: marketplacePlatformOrchestrator, query: "Find a data asset for cardiovascular real-world evidence with a high fit-score.", label: "Marketplace Agent" },
        { agent: kpiPlatformOrchestrator, query: "Summarize the governance compliance rate for the last quarter.", label: "KPI Agent" },
        { agent: evidencePlatformOrchestrator, query: "Design a study protocol for HER2+ breast cancer survival analysis.", label: "Evidence Agent" }
    ];

    const results: BenchResult[] = [];

    // PHASE 1: Sequential Fleet Test
    console.log('\n[PHASE 1] SEQUENTIAL FLEET VALIDATION');
    for (const item of fleet) {
        const res = await benchmarkAgent(item.agent, item.query, item.label);
        results.push(res);
    }

    // PHASE 2: Parallel Burst Test (Blackwell Concurrency)
    console.log('\n[PHASE 2] PARALLEL BURST TEST (4 Concurrent Agents)');
    const burstStart = Date.now();
    const burstQueries = [
        benchmarkAgent(accessPlatformOrchestrator, "Access check qin", "Burst-Access"),
        benchmarkAgent(qualityPlatformOrchestrator, "Quality check patient", "Burst-Quality"),
        benchmarkAgent(marketplacePlatformOrchestrator, "Marketplace search oncology", "Burst-Marketplace"),
        benchmarkAgent(kpiPlatformOrchestrator, "KPI summary", "Burst-KPI")
    ];
    
    const burstResults = await Promise.all(burstQueries);
    const burstDuration = (Date.now() - burstStart) / 1000;
    
    console.log('\n========================================================');
    console.log('📊 BENCHMARK SUMMARY');
    console.log('========================================================');
    console.table(results.map(r => ({
        Agent: r.agent,
        Status: r.status,
        Latency: `${r.duration.toFixed(2)}s`,
        'Est. TPS': r.tps.toFixed(1)
    })));

    console.log(`\n✨ Parallel Burst completed in ${burstDuration.toFixed(2)}s`);
    console.log(`📈 Concurrent Throughput: ${(burstResults.reduce((acc, r) => acc + r.tokens, 0) / burstDuration).toFixed(1)} Aggregate TPS`);
    console.log('========================================================');
}

runFleetBenchmark().catch(err => {
    console.error('Fatal benchmark error:', err);
    process.exit(1);
});
