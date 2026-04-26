import { describe, it, expect } from 'vitest';
import { dispatchSemanticAction } from '../actions/semantic-actions';

interface MinimalModel {
    id: string;
}

describe('AI Registry Enhancement Tests', () => {

    it('should recommend models based on Scientific objective', async () => {
        const models = await dispatchSemanticAction('RecommendModelByObjective', { objective: 'SCIENTIFIC' });
        expect(models).toBeDefined();
        expect(models.length).toBeGreaterThan(0);
        expect(models.some((m: MinimalModel) => m.id === 'claude-3-7-sonnet')).toBe(true);
    });

    it('should recommend models based on Commercial objective', async () => {
        const models = await dispatchSemanticAction('RecommendModelByObjective', { objective: 'COMMERCIAL' });
        expect(models.some((m: MinimalModel) => m.id === 'AI-005')).toBe(true);
    });

    it('should retrieve clinical safety guardrails for a model', async () => {
        const guardrails = await dispatchSemanticAction('QueryModelGuardrails', { modelId: 'claude-3-7-sonnet' });
        expect(guardrails).toBeDefined();
        expect(guardrails.clinicalSafety).toBe(96);
        expect(guardrails.privacy).toBe('Shielded');
        expect(guardrails.compliance).toContain('HIPAA');
    });

    it('should return null guardrails for invalid modelId', async () => {
        const guardrails = await dispatchSemanticAction('QueryModelGuardrails', { modelId: 'non-existent' });
        expect(guardrails).toBeNull();
    });
});
