import dotenv from 'dotenv';
dotenv.config();

// --- BLACKWELL ENGINE OVERRIDES ---
process.env.LLM_PROVIDER = 'ollama';
process.env.OLLAMA_BASE_URL = 'https://ollama.clinivisa.com/v1'; 
process.env.OLLAMA_MODEL = 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M';
process.env.OLLAMA_FAST_MODEL = 'gemma-4:latest';
process.env.OLLAMA_REASONING_MODEL = 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M';
process.env.NODE_ENV = 'production';

import { runPolicyGraph } from '../lib/agents/orchestration/policy-graph';
import { runQualityGraph } from '../lib/agents/orchestration/quality-graph';
import { runAccessGraph } from '../lib/agents/orchestration/access-graph';
import { flushLangfuse } from '../lib/agents/observability/langfuse-bridge';

async function verifyBlackwellOrchestration() {
    console.log('🚀 INITIALIZING LANGGRAPH BLACKWELL VERIFICATION...');
    console.log(`📡 GATEWAY: ${process.env.OLLAMA_BASE_URL}`);
    console.log('--------------------------------------------------');

    const tests = [
        { name: 'Policy Router (FAST TIER)', fn: () => runPolicyGraph("What is the quality score for oncology?", "verif-1") },
        { name: 'Access Graph (COMPLIANCE)', fn: () => runAccessGraph("Does user qin have oncology access?", "verif-2") },
        { name: 'Quality Graph (REASONING)', fn: () => runQualityGraph("Analyze throughput metrics for hematology.", "verif-3") }
    ];

    for (const test of tests) {
        console.log(`\n🔍 [RUNNING] ${test.name}`);
        const start = Date.now();
        try {
            const result = await test.fn();
            const duration = (Date.now() - start) / 1000;
            console.log(`✅ [SUCCESS] ${test.name} in ${duration.toFixed(2)}s`);
            
            if (result.errors && result.errors.length > 0) {
                console.log(`⚠️ ATTEMPTED RETRIES: ${result.errors.length}`);
                console.log(`❌ ERROR LOG:`, JSON.stringify(result.errors[0]));
            }
        } catch (error: any) {
            console.error(`❌ [FAILURE] ${test.name}: ${error.message}`);
        }
    }

    console.log('\n⏳ Flushing Langfuse telemetry...');
    await flushLangfuse();
    console.log('🏁 VERIFICATION COMPLETE');
}

verifyBlackwellOrchestration();
