import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

const OLLAMA_ENDPOINT = process.env.OLLAMA_ENDPOINT || 'https://ollama.clinivisa.com/v1/chat/completions';
const MODEL_FAST = 'gemma-4:latest';
const MODEL_REASONING = 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M';

async function benchmarkModel(modelName: string, prompt: string, label: string = 'Inference') {
    console.log(`\n-----------------------------------------------------------`);
    console.log(`🚀 [${label}] BENCHMARKING MODEL: ${modelName}`);
    console.log(`📝 PROMPT: "${prompt}"`);
    
    const start = Date.now();
    let ttft = 0;
    let totalTokens = 0;
    let fullText = '';

    try {
        const response = await axios.post(OLLAMA_ENDPOINT, {
            model: modelName,
            messages: [{ role: 'user', content: prompt }],
            stream: true,
            temperature: 0.2
        }, { responseType: 'stream' });

        console.log(`📡 [${modelName}] RESPONSE STATUS: ${response.status}`);
        
        return new Promise((resolve, reject) => {
            response.data.on('data', (chunk: Buffer) => {
                const lines = chunk.toString().split('\n').filter(line => line.trim() !== '');
                for (const line of lines) {
                    if (line.includes('[DONE]')) continue;
                    try {
                        const jsonStr = line.replace('data: ', '');
                        if (jsonStr === '[DONE]') continue;
                        const json = JSON.parse(jsonStr);
                        const content = json.choices[0].delta.content;
                        if (content) {
                            if (ttft === 0) {
                                ttft = Date.now() - start;
                            }
                            fullText += content;
                            totalTokens++;
                        }
                    } catch (e) {
                        // Handle partial chunks or non-json lines
                    }
                }
            });

            response.data.on('end', () => {
                const totalDuration = (Date.now() - start) / 1000;
                const activeDuration = totalDuration - (ttft / 1000);
                const tps = totalTokens / (activeDuration > 0 ? activeDuration : 1);
                
                console.log(`✅ [${modelName}] COMPLETE`);
                console.log(`⏱️  TTFT (Latency): ${ttft}ms`);
                console.log(`📈 TPS (Throughput): ${tps.toFixed(2)}`);
                console.log(`📊 TOTAL TOKENS: ${totalTokens}`);
                console.log(`⏳ TOTAL DURATION: ${totalDuration.toFixed(2)}s`);
                console.log(`📝 PREVIEW: ${fullText.substring(0, 100).replace(/\n/g, ' ')}...`);
                resolve({ ttft, tps, totalDuration });
            });

            response.data.on('error', (err: any) => reject(err));
        });
    } catch (error: any) {
        console.error(`❌ [${modelName}] BENCHMARK FAILED: ${error.message}`);
        return null;
    }
}

async function runBenchmarkSuite() {
    console.log('🏁 STARTING PRODUCTION PERFORMANCE AUDIT (v2.0)...');
    console.log(`🌍 ENDPOINT: ${OLLAMA_ENDPOINT}`);

    // PHASE 1: SEQUENTIAL ISOLATION
    console.log('\n[PHASE 1] SEQUENTIAL ISOLATION (Single-Model Throughput)');
    const isolationPrompt = "Analyze the structural integrity of a 100-story carbon-nanotube reinforced skyscraper under 200mph wind loads.";
    
    await benchmarkModel(MODEL_FAST, isolationPrompt, 'FAST ISOLATED');
    await benchmarkModel(MODEL_REASONING, isolationPrompt, 'REASONING ISOLATED');

    // PHASE 2: CONCURRENT LOAD
    console.log('\n[PHASE 2] CONCURRENT LOAD (Fast + Reasoning Stress Test)');
    console.log('Running models simultaneously to test VRAM multi-tenancy...');
    
    const start = Date.now();
    await Promise.all([
        benchmarkModel(MODEL_FAST, 'Solve: x^4 - 16 = 0', 'FAST CONCURRENT'),
        benchmarkModel(MODEL_REASONING, 'Detailed architectural blueprint for a federated machine learning substrate on Kubernetes.', 'REASONING CONCURRENT')
    ]);
    const duration = (Date.now() - start) / 1000;
    
    console.log(`\n✨ AUDIT COMPLETE: Total time ${duration.toFixed(2)}s`);
}

runBenchmarkSuite().catch(console.error);
