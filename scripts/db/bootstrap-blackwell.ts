/**
 * scripts/db/bootstrap-blackwell.ts
 * 
 * Blackwell-optimized database initialization and seeding.
 * Ensures the instance is self-sufficient and fully metadata-aware.
 */

import { db } from '../../packages/core/db/src/factory';
import { ensureFullSchema } from '../../packages/core/db/src/bootstrap';
import { spawn } from 'child_process';
import path from 'path';

async function runSeed() {
    console.log("\n[BLACKWELL] Triggering Master Metadata Seeding...");
    return new Promise((resolve, reject) => {
        const proc = spawn('npx', ['tsx', path.join(process.cwd(), 'scripts', 'db', 'seed-all.ts')], {
            stdio: 'inherit',
            env: { ...process.env, DB_PATH: process.env.DB_PATH || 'file:helix.db' }
        });

        proc.on('close', (code) => {
            if (code === 0) resolve(true);
            else reject(new Error(`Master seed failed with code ${code}`));
        });
    });
}

async function main() {
    console.log("🏙️  Starting Blackwell Environment Bootstrap...");
    const start = Date.now();

    try {
        // 1. Ensure Schema
        console.log("[BLACKWELL] Ensuring database schema...");
        await ensureFullSchema(db);

        // 2. Run Comprehensive Seed
        await runSeed();

        // 3. Final Verification
        const entities = await db.query("SELECT COUNT(*) as count FROM entity_definitions");
        const fields = await db.query("SELECT COUNT(*) as count FROM field_definitions");
        
        console.log(`\n✅ Blackwell Bootstrap Complete in ${Date.now() - start}ms`);
        console.log(`📊 Current State: ${(entities[0] as any).count} entities, ${(fields[0] as any).count} fields.`);
        
        process.exit(0);
    } catch (error) {
        console.error("❌ Blackwell Bootstrap Failed:", error);
        process.exit(1);
    }
}

main().catch(console.error);
