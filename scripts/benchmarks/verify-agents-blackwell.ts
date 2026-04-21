import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config(); // Primary .env as fallback

// --- BLACKWELL ENGINE OVERRIDES (Must be set before orchestrator imports) ---
process.env.LLM_PROVIDER = 'ollama';
process.env.OLLAMA_BASE_URL = 'https://ollama.clinivisa.com/v1'; 
process.env.OLLAMA_MODEL = 'qwen-blackwell';
process.env.OLLAMA_FAST_MODEL = 'qwen-blackwell';
process.env.OLLAMA_REASONING_MODEL = 'qwen-blackwell';
process.env.NEXUS_BASE_URL = 'https://nexus.clinivisa.com'; 
process.env.MEDICAL_MCP_URL = 'https://medical.clinivisa.com/mcp'; 
process.env.NODE_ENV = 'production'; // Force ollama as primary

import { accessPlatformOrchestrator } from '../lib/agents/access/access-orchestrator';
import { generateQualityResponse } from '../lib/agents/quality-agent';
import { marketplacePlatformOrchestrator } from '../lib/agents/marketplace/marketplace-orchestrator';
import { kpiPlatformOrchestrator } from '../lib/agents/kpi/kpi-orchestrator';

/**
 * HELIX PERFORMANCE AUDIT - NVIDIA BLACKWELL (SM_121)
 * --------------------------------------------------
 * Testing the optimized 26B-A4B-IT Gemma-4 engine (MoE) over the public Cloudflare tunnel.
 * 
 * Performance Goals:
 * 1. TTFT (Time to First Token) < 500ms
 * 2. TPH (Tokens Per Second) > 15
 * 3. Parallel Throughput: 4 concurrent agents
 */
async function runPerformanceAudit() {
    console.log('🚀 INITIALIZING HELIX PERFORMANCE AUDIT (BLACKWELL SM_121)...');
    console.log(`📡 PUBLIC GATEWAY: ${process.env.OLLAMA_BASE_URL}`);
    console.log(`🤖 LLM ENGINE: ${process.env.OLLAMA_MODEL} (MoE Optimized)`);
    console.log('--------------------------------------------------');

    // TEST 1: SEQUENTIAL REASONING (Baseline)
    const sequentialTests = [
        { name: 'Access Agent (Identity)', query: 'Check if user qin has access to oncology.', orchestrator: accessPlatformOrchestrator },
        { name: 'Marketplace Concierge', query: 'Fit-score for cardiovascular?', orchestrator: marketplacePlatformOrchestrator },
        { name: 'KPI Analytics', query: 'Show governance score for Q1.', orchestrator: kpiPlatformOrchestrator }
    ];

    for (const test of sequentialTests) {
        console.log(`\n🔍 [TEST START] ${test.name}`);
        const start = Date.now();
        try {
            // Mapping to the specific orchestrator for domain-accurate verification
            const result = (test.name === 'Marketplace Concierge') 
                ? await test.orchestrator.generateText(test.query)
                : await test.orchestrator.generateText(test.query, `audit-${Date.now()}`);
            
            const duration = (Date.now() - start) / 1000;
            console.log(`✅ [TEST END] ${test.name} SUCCESS [Lat: ${duration.toFixed(2)}s]`);
            if (result.text) {
                console.log(`📝 RESPONSE: ${result.text.substring(0, 100)}...`);
            }
        } catch (e: any) {
            console.log(`⚠️  [TEST FAILURE] ${test.name} ERROR: ${e.message || e}`);
        }
    }

    // TEST 2: PARALLEL STRESS TEST (Blackwell Throughput)
    console.log('\n🔥 BURST TEST: Spawning 4 Parallel Sub-Agents...');
    const stressStart = Date.now();
    try {
        const results = await Promise.all([
            accessPlatformOrchestrator.generateText('Access audit qin', 'burst-1'),
            generateQualityResponse('Quality scan hematology', 'burst-2'),
            marketplacePlatformOrchestrator.generateText('Marketplace pricing info'),
            kpiPlatformOrchestrator.generateText('KPI Drift report', 'burst-3')
        ]);
        const stressDuration = (Date.now() - stressStart) / 1000;
        console.log(`✨ BURST SUCCESS: Handled 4 agents in ${stressDuration.toFixed(2)}s`);
        console.log(`📈 AVERAGE LATENCY: ${(stressDuration / 4).toFixed(2)}s per sub-agent.`);
    } catch (error) {
        console.error('❌ BURST FAILURE: Engine Overload or DNS Block.');
    }

    console.log('\n--------------------------------------------------');
    console.log('🏁 PERFORMANCE AUDIT COMPLETE');
}

runPerformanceAudit().catch(err => {
    console.error('CRITICAL AUDIT FAILURE:', err);
    process.exit(1);
});

