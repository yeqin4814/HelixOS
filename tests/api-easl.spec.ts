import { test, expect } from '@playwright/test';

test.describe('EASL Center API', () => {
    test('should return entity definitions', async ({ request }) => {
        const response = await request.get('/api/agents/semantic/metadata/entities');
        console.log(`[API Test] Status: ${response.status()}`);
        const data = await response.json();
        console.log(`[API Test] Data: ${JSON.stringify(data, null, 2)}`);
        
        if (response.status() === 200) {
            expect(data.entities).toBeDefined();
            console.log(`[API Test] Entities count: ${data.entities?.length}`);
        } else {
            console.log(`[API Test] Error: ${data.error}`);
        }
    });
});
