/**
 * Smoke test for the Ollama -> llama-server Qwen 35B migration.
 * Exercises parseIntentWithAgent (discover) and synthesizeResults (synthesis)
 * end-to-end through the AI SDK abstraction.
 *
 * Run: npx tsx scripts/smoke-llm-migration.ts
 */

import { config as loadEnv } from 'dotenv';
import path from 'path';

// Load .env then .env.local (Next.js-style precedence)
loadEnv({ path: path.resolve(__dirname, '..', '.env') });
loadEnv({ path: path.resolve(__dirname, '..', '.env.local'), override: true });

async function main() {
  // Lazy-load so dotenv applies first.
  const { parseIntentWithAgent } = await import('../lib/actions/research/discover-agent-actions');
  const { synthesizeResults } = await import('../lib/actions/research/synthesis-agent');
  const { getModel, instrumentedGenerateText } = await import('../packages/core/agents/src/voltagent-config');

  console.log('--- 0. Fast tier (Gemma 4 E4B) direct test ---');
  const tFast = Date.now();
  const fastResult = await instrumentedGenerateText({
    model: getModel('fast'),
    taskName: 'smoke-fast-tier',
    messages: [{ role: 'user', content: 'Reply with exactly: PONG' }],
    temperature: 0,
    maxOutputTokens: 20,
  });
  console.log(`(${Date.now() - tFast}ms) fast-tier modelId=${fastResult.modelId || 'n/a'} text=${JSON.stringify(fastResult.text)}`);

  console.log('\n--- 1. Discover: parseIntentWithAgent ---');
  const t1 = Date.now();
  const intent = await parseIntentWithAgent(
    'Latest RCTs on SGLT2 inhibitors for type 2 diabetes in elderly patients'
  );
  console.log(`(${Date.now() - t1}ms)`, JSON.stringify(intent, null, 2));

  console.log('\n--- 2. Synthesis: synthesizeResults ---');
  const fakeResults = {
    pubmed: [
      {
        id: 'pm1',
        title: 'Empagliflozin in elderly type 2 diabetes: 12-month RCT',
        abstract: 'Randomized trial of empagliflozin vs placebo showing 1.2% HbA1c reduction.',
        authors: ['Smith J', 'Doe A'],
        journal: 'NEJM',
        year: 2025,
        doi: '10.1056/x',
        evidenceLevel: 'RCT' as const,
        relevanceScore: 0.9,
      },
    ],
    clinicalTrials: [],
    cochrane: [],
    totalResults: 1,
    deduplicationStats: { beforeDeduplication: 1, afterDeduplication: 1, duplicatesRemoved: 0 },
  };
  const t2 = Date.now();
  const synth = await synthesizeResults(fakeResults as any, 'SGLT2 inhibitors elderly');
  console.log(`(${Date.now() - t2}ms)`);
  console.log('title:', synth.title);
  console.log('summary:', synth.summary?.slice(0, 200));
  console.log('keyThemes:', synth.keyThemes?.slice(0, 3));

  console.log('\n✓ Migration smoke test PASSED');
}

main().catch((err) => {
  console.error('✗ Smoke test FAILED:', err);
  process.exit(1);
});
