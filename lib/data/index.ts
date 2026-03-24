/**
 * Data Layer — Barrel Index
 *
 * Centralizes access to all mock data and fixtures in the system.
 * New code should import from '@/lib/data' instead of reaching into
 * individual scattered files.
 *
 * Consolidation roadmap (Finding F5):
 *   ✅ lib/data/mock-models.ts       — Already in lib/data/
 *   ✅ lib/data/mock-marketplace-data.ts — Already in lib/data/
 *   ✅ lib/data/mock-quality-data.ts  — Already in lib/data/
 *   ✅ lib/data/mock-incidents.ts     — Already in lib/data/
 *   ↗ lib/comparison-data.ts         — Re-exported here
 *   ↗ lib/contract-data.ts           — Re-exported here
 *   ↗ lib/insights-data.ts           — Re-exported here
 *   ↗ lib/lineage-op-data.ts         — Re-exported here
 *   ↗ lib/marketplace-data.ts        — Re-exported here
 *   ↗ lib/observability-data.ts      — Re-exported here
 *   ↗ lib/quality-data.ts            — Re-exported here
 *   ↗ lib/synthetic-data.ts          — Re-exported here
 *   ↗ lib/triage-data.ts             — Re-exported here
 *
 * Once all consumers are migrated, the scattered files can be
 * physically moved into lib/data/ and the re-exports removed.
 */

// ── Consolidated data files ──────────────────────────────────────────
export { MOCK_MODELS } from './mock-models';
export { MOCK_INCIDENTS } from './mock-incidents';

// ── Previously scattered lib/*-data.ts files ────────────────────────────
// These are now physically located in lib/data/
export * from './comparison-data';
export * from './contract-data';
export * from './insights-data';
export * from './insights-results';
export * from './lineage-op-data';
export * from './marketplace-data';
export * from './observability-data';
export * from './quality-data';
export * from './synthetic-data';
export * from './triage-data';
