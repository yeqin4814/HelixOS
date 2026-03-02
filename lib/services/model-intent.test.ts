import { test, expect, describe } from 'vitest';
import { modelRegistryService } from './model-registry-service';

describe('Model Registry Intent Evaluation', () => {

    test('should recommend fast and cheap models', async () => {
        const intent = "I need a fast and cheap model for small tasks";
        const results = await modelRegistryService.recommendModelsByIntent(intent);

        // GPT-4o Mini should be top for speed/cost
        expect(results[0].id).toBe('gpt-4o-mini');
    });

    test('should recommend smart scientific models', async () => {
        const intent = "High reasoning for complex scientific research";
        const results = await modelRegistryService.recommendModelsByIntent(intent);

        // Claude 3.7 Sonnet should be top for reasoning + scientific
        expect(results[0].id).toBe('claude-3-7-sonnet');
    });

    test('should recommend clinical extraction models', async () => {
        const intent = "structured extraction from clinical documents";
        const results = await modelRegistryService.recommendModelsByIntent(intent);

        // Claude should win on extraction scores
        expect(results[0].name).toContain('Claude');
    });
});
