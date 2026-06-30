import { test, expect, Page } from '@playwright/test';

const SERIALIZATION_SIGNATURES = [
    'Only plain objects can be passed to Client Components from Server Components',
    'AIMessage',
];

function captureSerializationSignals(page: Page) {
    const hits: string[] = [];

    page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        const text = msg.text();
        if (SERIALIZATION_SIGNATURES.some((sig) => text.includes(sig))) {
            hits.push(`[console] ${text}`);
        }
    });

    page.on('pageerror', (error) => {
        const text = String(error?.message || error);
        if (SERIALIZATION_SIGNATURES.some((sig) => text.includes(sig))) {
            hits.push(`[pageerror] ${text}`);
        }
    });

    return hits;
}

test.describe('Agent Serialization Regression', () => {
    test('Marketplace concierge + omnibox interactions do not emit serialization errors', async ({ page }) => {
        test.setTimeout(90000);

        await page.addInitScript(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });

        const serializationHits = captureSerializationSignals(page);

        await page.goto('/marketplace');
        await expect(page).toHaveURL(/.*\/marketplace/);

        await page.getByText('Active Support', { exact: true }).click();
        const intentInput = page.getByPlaceholder(/I'm looking for patient segments/i);
        await expect(intentInput).toBeVisible();
        await intentInput.fill('Find oncology cohorts with high biomarker adoption in APAC');
        await intentInput.press('Enter');

        // Wait for the concierge flow to proceed to analysis/results state.
        await expect(page.getByText(/Matches|Refined Results Available/i)).toBeVisible({ timeout: 20000 });

        const commandKey = process.platform === 'darwin' ? 'Meta' : 'Control';
        await page.keyboard.press(`${commandKey}+k`);

        const omnibox = page.getByPlaceholder('Helix OS Intent: Search, Navigate, or Automate...');
        await expect(omnibox).toBeVisible({ timeout: 10000 });
        await omnibox.fill('oncology biomarkers trial');

        // searchGlobalAction is called on >=3 chars; small buffer for async server action roundtrip.
        await page.waitForTimeout(2500);

        expect(
            serializationHits,
            `Unexpected serialization signals found:\n${serializationHits.join('\n')}`,
        ).toEqual([]);
    });

    test('Semantic MCP endpoint responds without serialization signature', async ({ request }) => {
        const response = await request.post('/api/agents/semantic/mcp', {
            data: {
                jsonrpc: '2.0',
                method: 'tools/call',
                params: {
                    name: 'get_governed_context',
                    arguments: {
                        zone: 'Governance',
                        ontologyStandard: 'CDISC',
                    },
                },
                id: 101,
            },
        });

        expect(response.ok()).toBeTruthy();

        const bodyText = await response.text();
        for (const sig of SERIALIZATION_SIGNATURES) {
            expect(bodyText).not.toContain(sig);
        }

        const payload = JSON.parse(bodyText);
        expect(payload).toHaveProperty('jsonrpc', '2.0');
        expect(payload).toHaveProperty('result');
    });
});
