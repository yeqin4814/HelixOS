"use server"

import { simulateMolecule } from '@/packages/core/agents/src/tools/molecule-lab';

export async function runMoleculeSimulation(smiles: string) {
    try {
        const result = await (simulateMolecule as any).execute({ smiles });
        if (result && typeof result === 'object' && 'error' in result) {
            return { success: false, error: result.error as string, details: (result as any).details as string };
        }
        return { success: true, data: result };
    } catch (error) {
        return { success: false, error: 'Simulation failed', details: (error as Error).message };
    }
}
