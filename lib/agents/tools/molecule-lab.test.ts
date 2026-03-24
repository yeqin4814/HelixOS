import { test, expect, describe } from 'vitest';
import { simulateMolecule } from './molecule-lab';

describe('Molecule Lab Tools', () => {

    test('simulateMolecule returns valid properties for a SMILES string', async () => {
        const smiles = "CC(=O)OC1=CC=CC=C1C(=O)O"; // Aspirin
        // @ts-ignore - Tool type might not be fully recognized by vitest runner until implemented
        const result = await simulateMolecule.execute({ smiles });

        expect((result as any)).toHaveProperty('affinity');
        expect((result as any)).toHaveProperty('toxicity');
        expect((result as any)).toHaveProperty('solubility');
        expect(typeof (result as any).affinity).toBe('number');
        expect((result as any).affinity).toBeLessThan(0); // Binding affinity is usually negative
    });

    test('simulateMolecule handles invalid SMILES gracefully', async () => {
        const smiles = "INVALID_SMILES";
        // @ts-ignore
        const result = await simulateMolecule.execute({ smiles });
        expect((result as any)).toHaveProperty('error');
    });
});
