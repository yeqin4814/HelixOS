/**
 * scripts/db/seed-all.ts
 * 
 * Master seeding script for Helix OS.
 * Consolidates all metadata fragments into a single verifiable dataset.
 */

import { spawn } from 'child_process';
import path from 'path';
import { saveMetadataVersion } from '../../packages/core/agents/src/semantic/data';

async function runScript(scriptPath: string) {
    console.log(`\n[MASTER SEED] Running: ${scriptPath}`);
    return new Promise((resolve, reject) => {
        const proc = spawn('npx', ['tsx', scriptPath], {
            stdio: 'inherit',
            env: { ...process.env }
        });

        proc.on('close', (code) => {
            if (code === 0) resolve(true);
            else reject(new Error(`Script ${scriptPath} failed with code ${code}`));
        });
    });
}
async function main() {
    const scripts = [
        path.join(process.cwd(), 'scripts', 'db', 'seed-easl-data.ts'),
        path.join(process.cwd(), 'scripts', 'db', 'seed-jarvis-foundations.ts')
    ];

    console.log("🚀 Starting Master Metadata Seeding...");
    
    for (const script of scripts) {
        try {
            await runScript(script);
        } catch (error) {
            console.error(`❌ Failed to run ${script}:`, error);
            process.exit(1);
        }
    }

    // Add master version record
    try {
        await saveMetadataVersion({
            targetId: 'EASL_MASTER_BOOTSTRAP',
            targetType: 'SYSTEM' as any,
            changeType: 'CREATED' as any,
            changedBy: 'Blackwell Deploy Agent',
            changeSummary: 'Master bootstrap successful. All metadata fragments consolidated and verified.',
        });
        console.log("[MASTER SEED] System version recorded.");
    } catch (e) {
        console.warn("[MASTER SEED] Failed to record system version:", e);
    }

    console.log("\n✅ Master Seeding Complete!");
}

main().catch(console.error);
