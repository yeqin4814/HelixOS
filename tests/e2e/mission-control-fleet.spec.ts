import { test, expect } from '@playwright/test';

/**
 * Mission Control - Agent Fleet & Execution Tests
 * 
 * Verifies the integration of Microsoft Agent Framework orchestrators
 * within the Mission Control UI.
 */

test.describe('Mission Control - Agent Fleet', () => {

    test.beforeEach(async ({ page }) => {
        await page.route('**/api/agents', async (route) => {
            const request = route.request();
            if (request.method() === 'GET') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        agents: [
                            { id: 'quality-agent', name: 'Quality Agent', purpose: 'Quality monitoring', status: 'active', subAgentCount: 5, subAgents: [] },
                            { id: 'policy-agent', name: 'Policy Agent', purpose: 'Policy governance', status: 'active', subAgentCount: 5, subAgents: [] },
                            { id: 'access-agent', name: 'Access Agent', purpose: 'Access control', status: 'active', subAgentCount: 4, subAgents: [] },
                            { id: 'kpi-agent', name: 'KPI Agent', purpose: 'KPI analytics', status: 'active', subAgentCount: 3, subAgents: [] },
                            { id: 'search-agent', name: 'Search Agent', purpose: 'Semantic search', status: 'active', subAgentCount: 2, subAgents: [] },
                            { id: 'evidence-agent', name: 'Evidence Agent', purpose: 'Evidence intelligence', status: 'active', subAgentCount: 2, subAgents: [] },
                            { id: 'semantic-agent', name: 'Semantic Agent', purpose: 'Semantic orchestration', status: 'active', subAgentCount: 2, subAgents: [] }
                        ]
                    }),
                });
            }

            const payload = request.postDataJSON() as { message?: string };
            const message = (payload?.message || '').toLowerCase();
            let response = 'Routing complete. Audit completed successfully by The Auditor.';

            if (message.includes('access')) {
                response = 'Routing complete. The Gatekeeper reviewed request and status is APPROVED.';
            } else if (message.includes('predict')) {
                response = 'Routing complete. The Forecaster prepared a 6-month prediction.';
            }

            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    agentId: 'quality-agent',
                    response,
                    executionId: 'exec-test-1',
                    timestamp: new Date().toISOString()
                }),
            });
        });

        await page.goto('/command-center/mission-control');
        // Wait for system initialization message
        await expect(page.getByText(/Global Data Swarm initialized/i)).toBeVisible({ timeout: 10000 });
    });

    test('should display total agent fleet in the FLEET tab', async ({ page }) => {
        // Switch to Fleet tab
        await page.getByRole('button', { name: /FLEET/i }).click();

        // Verify primary agents are visible (DOM text is title case, CSS makes it uppercase visually)
        await expect(page.getByRole('heading', { name: 'Quality Agent' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Policy Agent' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Access Agent' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'KPI Agent' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Search Agent' })).toBeVisible();

        // Verify fleet includes newer agents
        await expect(page.getByRole('heading', { name: 'Evidence Agent' })).toBeVisible();
        await expect(page.getByRole('heading', { name: /Semantic Agent/i })).toBeVisible();
    });

    test('should execute Quality Agent intent and show sub-agent usage', async ({ page }) => {
        const input = page.getByPlaceholder(/Check table clinical_trials/i);
        await input.fill('Run validation audit on critical_assets');
        await page.getByRole('button', { name: /Execute Intent/i }).click();

        // Should show routing feedback
        await expect(page.getByText(/Routing/i)).toBeVisible();

        // Verify narrative feed updates
        await expect(page.locator('div.overflow-y-auto').getByText(/The Auditor/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Audit completed successfully/i)).toBeVisible();
    });

    test('should execute Access Agent intent and show Gatekeeper engagement', async ({ page }) => {
        const input = page.getByPlaceholder(/Check table clinical_trials/i);
        await input.fill('I need access to the genomics dataset for cancer research');
        await page.getByRole('button', { name: /Execute Intent/i }).click();

        // Verify Gatekeeper engagment in results/narrative
        // Note: The synthesizer should mention 'The Gatekeeper' was used
        await expect(page.getByText(/The Gatekeeper/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/APPROVED/i).or(page.getByText(/ESC/i))).toBeVisible();
    });

    test('should execute KPI Agent intent and show Forecaster metrics', async ({ page }) => {
        const input = page.getByPlaceholder(/Check table clinical_trials/i);
        await input.fill('Predict storage growth for the next year');
        await page.getByRole('button', { name: /Execute Intent/i }).click();

        await expect(page.getByText(/The Forecaster/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/6-month prediction/i)).toBeVisible();
    });
});
