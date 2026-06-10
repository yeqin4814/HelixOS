import { test, expect } from '@playwright/test';

/**
 * Command Center Governance Ralph Loop
 * 
 * Verifies:
 * 1. Admin Persona Access
 * 2. Governance Agent Trigger
 * 3. Governance orchestration result loop interaction
 */
test.describe('Command Center Governance Ralph Loop', () => {

    test('Admin Persona -> Command Center -> Governance Agent Loop', async ({ page, context }) => {
        test.setTimeout(60000);

        await page.route('**/api/command-center/governance', async (route) => {
            const output = {
                progress: [
                    'Understanding request',
                    'Routing into KPI capability graph',
                    'Executing drift and threshold checks',
                    'Drafting recommendation',
                ],
                result: {
                    title: 'Governance Risk & Action Summary',
                    summary: 'Policy drift hotspots detected and sequenced into remediation actions.',
                    actions: [
                        'Escalate top exception cluster to policy owner',
                        'Tighten supporting evidence requirements for high-impact approvals',
                    ],
                    kpiFlow: {
                        intent: 'query',
                        capabilityPath: [
                            'The Calculator: metric aggregation',
                            'The Forecaster: trend analysis',
                            'The Alerter: threshold monitoring',
                        ],
                        checks: [
                            { name: 'Data Quality Drift', status: 'alert', value: '+3.4%', trend: '7d' },
                            { name: 'Policy Fit Score', status: 'watch', value: '88', trend: '-2 pts' },
                            { name: 'Exception Velocity', status: 'watch', value: '12/day', trend: '+18%' },
                        ],
                    },
                    actionModules: [
                        {
                            id: 'module-1',
                            title: 'Escalate top exception cluster to policy owner',
                            summary: 'Structured kpi agent run with evidence and measurable checks.',
                            owner: 'KPI Agent',
                            runQuery: 'Escalate top exception cluster to policy owner. Context: Assess policy drift risk for current access approvals',
                        },
                    ],
                    toolCalls: [
                        { name: 'reasoning-model:analyze', status: 'ok', detail: 'Synthesised governance summary + recommended actions' },
                        { name: 'kpi-graph', status: 'ok', detail: 'Routed as intent="query"', latencyMs: 42 },
                    ],
                },
                orchestration: {
                    engine: 'langgraph',
                    modelTier: 'reasoning',
                    modelId: 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M',
                },
            };

            // UI POSTs `stream: true` and parses Server-Sent Events. The previous
            // application/json mock left the SSE reader waiting forever for a
            // `complete` frame. Encode the same payload as SSE so the test exercises
            // the production wire format.
            const sseFrames = [
                { type: 'meta', conversationId: 'conv-ralph-loop' },
                { type: 'phase', phase: 'intake', step: 0, label: 'Understanding request' },
                { type: 'phase', phase: 'analyzing', step: 1, label: 'Routing into KPI capability graph' },
                { type: 'delta', text: '{"summary":"Policy drift hotspots detected ' },
                { type: 'delta', text: 'and sequenced into remediation actions."}' },
                { type: 'phase', phase: 'synthesizing', step: 2, label: 'Executing drift and threshold checks' },
                {
                    type: 'tool-call',
                    toolCall: { name: 'reasoning-model:analyze', status: 'ok', detail: 'Synthesised governance summary + recommended actions' },
                },
                {
                    type: 'tool-call',
                    toolCall: { name: 'kpi-graph', status: 'ok', detail: 'Routed as intent="query"', latencyMs: 42 },
                },
                { type: 'complete', output },
            ];

            const body = sseFrames.map((evt) => `data: ${JSON.stringify(evt)}\n\n`).join('');

            await route.fulfill({
                status: 200,
                headers: {
                    'Content-Type': 'text/event-stream; charset=utf-8',
                    'Cache-Control': 'no-cache, no-transform',
                    Connection: 'keep-alive',
                    'X-Accel-Buffering': 'no',
                },
                body,
            });
        });

        // 1. Setup Admin Persona
        await context.clearCookies();
        await page.goto('/command-center');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // 2. Verify launcher state on command center
        await expect(page.getByRole('heading', { name: 'Where should we begin today?' })).toBeVisible();

        // 3. Trigger governance loop from launcher action chip
        const governanceButton = page.getByRole('button', { name: 'Governance Agent' });
        await expect(governanceButton).toBeVisible();
        await governanceButton.click();

        // 4. Start a run from suggested actions
        const suggestionButton = page.getByRole('button', { name: /Assess policy drift risk/i });
        await expect(suggestionButton).toBeVisible();
        await suggestionButton.click();

        // 5. Verify completed governance result surface
        await expect(page.getByRole('heading', { name: 'Governance Risk & Action Summary' })).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('KPI Capability Flow')).toBeVisible();
        await expect(page.getByText('Triggered Actions')).toBeVisible();

        // 6. Verify the query is captured in the conversation list (history surface).
        // Each completed turn renders the original query as a header above its result.
        // Suggestion chips are launcher-only and disappear once a turn is active —
        // replay happens through per-turn `Run again` controls instead.
        await expect(page.getByText('Assess policy drift risk for current access approvals').first()).toBeVisible();

        console.log("[TEST] Command Center Governance Ralph Loop verified successfully.");
    });
});
