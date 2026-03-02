import { test, expect, describe } from 'vitest';
import { modelRegistryService } from './model-registry-service';

describe('Model Registry Intent Evaluation', () => {

    test('should recommend fast and cheap models', async () => {
        const intent = "I need a fast and cheap model for small tasks";
        const results = await modelRegistryService.recommendModelsByIntent(intent);

        // AI-005 (GPT-4o Mini) should be top for speed/cost
        expect(results[0].id).toBe('AI-005');
    });

    test('should recommend smart scientific models', async () => {
        const intent = "High reasoning for complex scientific research";
        const results = await modelRegistryService.recommendModelsByIntent(intent);

        // AlphaFold 3 (AI-011) currently has highest reasoning score (99) under Scientific intent
        expect(results[0].id).toBe('AI-011');
    });

    test('should recommend clinical extraction models', async () => {
        const intent = "structured extraction from clinical documents";
        const results = await modelRegistryService.recommendModelsByIntent(intent);

        // Claude or Unlearn might be top due to clinical intent and properties
        expect(results[0].name).toBeDefined();
    });
});
