import { test, expect } from '@playwright/test';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

test.describe('OMOP Synthea Backend Loop', () => {
    test.setTimeout(120000);

    test('Run Pilot Synthea Ingestion Script and Validate DQD', async () => {
        console.log('[TEST] Executing Hardened Pilot Synthea Ingestion Pipeline...');
        
        // Execute the backend script as it would run in production CI/CD
        const { stdout, stderr } = await execAsync('npx tsx pilot_synthea_ingestion.ts', {
            env: { ...process.env, NODE_ENV: 'test' }
        });

        // 1. Verify standard output contains expected phrases
        expect(stdout).toContain('>>> PILOT: SYNTHEA-TO-OMOP HARDENED INGESTION');
        expect(stdout).toContain('>>> TRANSFORMING STAGED DATA...');
        expect(stdout).toContain('>>> FINAL DQD REPORT (Synthea Pilot):');
        expect(stdout).toContain('>>> INGESTION STATS:');
        expect(stdout).toContain('>>> DATA SAMPLE (OMOP V5.4):');

        // 2. Verify there are no critical structural errors in stderr
        if (stderr && stderr.includes('Error:') && !stderr.includes('DeprecationWarning')) {
            throw new Error(`Pipeline execution threw an error: ${stderr}`);
        }

        // 3. Verify DQD Date Validation success implicitly (if it didn't throw)
        // Check for specific records like "Standardized Patients" parsing correctly
        const patientMatch = stdout.match(/Standardized Patients:\s+(\d+)/);
        expect(patientMatch).not.toBeNull();
        if (patientMatch) {
            const patientCount = parseInt(patientMatch[1], 10);
            expect(patientCount).toBeGreaterThan(0);
        }

        const conditionMatch = stdout.match(/Standardized Conditions:\s+(\d+)/);
        expect(conditionMatch).not.toBeNull();
        if (conditionMatch) {
            const conditionCount = parseInt(conditionMatch[1], 10);
            expect(conditionCount).toBeGreaterThan(0);
        }

        // 4. Validate output mapping 
        // We know gender heuristic is fixing gender concepts and condition heuristic maps acute bronchitis
        expect(stdout).toContain('257083'); // Acute bronchitis code

        console.log('[TEST] Pilot Synthea Ingestion passed all programmatic backend checks.');
    });
});
