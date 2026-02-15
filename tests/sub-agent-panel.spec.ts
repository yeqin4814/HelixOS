import { test, expect } from '@playwright/test';

/**
 * Sub-Agent Panel Tests
 * 
 * Tests for the SubAgentPanel, AgentStatusCard, and AgentStatusGrid components.
 * Routes: /quality/agents and /policies/agents
 * 
 * Components already have data-testid attributes:
 * - SubAgentPanel: data-testid="sub-agent-panel"
 * - AgentStatusCard: data-testid="agent-status-card"
 * - AgentStatusGrid: data-testid="agent-status-grid"
 * - Status Indicator: data-testid="status-indicator" with data-status="active|idle|..."
 * - Agent Version: data-testid="agent-version"
 * - Tab content: data-testid="tasks-tab-content", "guardrails-tab-content", etc.
 * - Guardrail rules: data-testid="guardrail-rule"
 * - Performance metrics: data-testid="metric-latency", "metric-throughput", "metric-error-rate"
 */

test.describe('Sub-Agent Panel - Quality Center', () => {
    test.beforeEach(async ({ page }) => {
        // Correct route: /quality/agents (not /quality-center)
        await page.goto('/quality/agents');
        // Wait for the sub-agent panel to load
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });
    });

    test('should display agent status grid with 5 sub-agents', async ({ page }) => {
        // Verify the panel container exists
        const panel = page.locator('[data-testid="sub-agent-panel"]');
        await expect(panel).toBeVisible();

        // Verify the status grid
        const grid = panel.locator('[data-testid="agent-status-grid"]');
        await expect(grid).toBeVisible();

        // Verify all 5 agents are displayed
        const agents = grid.locator('[data-testid="agent-status-card"]');
        await expect(agents).toHaveCount(5);
    });

    test('should show status indicators for each agent', async ({ page }) => {
        const panel = page.locator('[data-testid="sub-agent-panel"]');

        // Each card should have a status indicator
        const cards = panel.locator('[data-testid="agent-status-card"]');
        const count = await cards.count();
        expect(count).toBe(5);

        for (let i = 0; i < count; i++) {
            const indicator = cards.nth(i).locator('[data-testid="status-indicator"]');
            await expect(indicator).toBeVisible();
        }
    });

    test('should display tab interface with correct tabs', async ({ page }) => {
        const panel = page.locator('[data-testid="sub-agent-panel"]');

        // Verify all 4 tabs exist
        await expect(panel.getByRole('tab', { name: /overview/i })).toBeVisible();
        await expect(panel.getByRole('tab', { name: /tasks/i })).toBeVisible();
        await expect(panel.getByRole('tab', { name: /guardrails/i })).toBeVisible();
        await expect(panel.getByRole('tab', { name: /performance/i })).toBeVisible();
    });

    test('should switch tabs when clicked', async ({ page }) => {
        // Click on Tasks tab
        await page.getByRole('tab', { name: /tasks/i }).click();

        // Verify tasks content is visible
        const tasksContent = page.locator('[data-testid="tasks-tab-content"]');
        await expect(tasksContent).toBeVisible({ timeout: 5000 });
    });

    test('should display performance metrics', async ({ page }) => {
        // Navigate to Performance tab
        const perfTab = page.getByRole('tab', { name: /performance/i });
        await perfTab.click();

        // Wait for tab content to switch
        const perfContent = page.locator('[data-testid="performance-tab-content"]');
        await expect(perfContent).toBeVisible({ timeout: 5000 });

        // Verify metric cards exist
        await expect(page.locator('[data-testid="metric-latency"]')).toBeVisible();
        await expect(page.locator('[data-testid="metric-throughput"]')).toBeVisible();
        await expect(page.locator('[data-testid="metric-error-rate"]')).toBeVisible();
    });

    test('should display guardrails dashboard', async ({ page }) => {
        // Navigate to Guardrails tab
        await page.getByRole('tab', { name: /guardrails/i }).click();

        // Verify guardrails content
        const guardrailsContent = page.locator('[data-testid="guardrails-tab-content"]');
        await expect(guardrailsContent).toBeVisible({ timeout: 5000 });

        // Should have at least one rule displayed
        const ruleItems = page.locator('[data-testid="guardrail-rule"]');
        await expect(ruleItems.first()).toBeVisible();
    });
});

test.describe('Sub-Agent Panel - Policy Center', () => {
    test.beforeEach(async ({ page }) => {
        // Correct route: /policies/agents (not /policies main page)
        await page.goto('/policies/agents');
        // Wait for the sub-agent panel to load
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });
    });

    test('should display agent status grid with 5 policy sub-agents', async ({ page }) => {
        const panel = page.locator('[data-testid="sub-agent-panel"]');
        await expect(panel).toBeVisible();

        // Verify all 5 Policy sub-agents
        await expect(page.getByText('The Sentinel')).toBeVisible();
        await expect(page.getByText('The Codifier')).toBeVisible();
        await expect(page.getByText('The Enforcer')).toBeVisible();
        await expect(page.getByText('The Arbiter')).toBeVisible();
        await expect(page.getByText('The Steward')).toBeVisible();
    });
});

test.describe('Agent Status Card - Component', () => {
    test('should display agent name and role', async ({ page }) => {
        await page.goto('/quality/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        const watchmanCard = page.locator('[data-testid="agent-status-card"]').filter({ hasText: 'The Watchman' });

        // Verify card contains role
        await expect(watchmanCard.getByText('Data Observability')).toBeVisible();
    });

    test('should display version number', async ({ page }) => {
        await page.goto('/quality/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        const card = page.locator('[data-testid="agent-status-card"]').first();

        // Version should be visible
        const version = card.locator('[data-testid="agent-version"]');
        await expect(version).toBeVisible();
    });

    test('should have manual trigger button', async ({ page }) => {
        await page.goto('/quality/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        const card = page.locator('[data-testid="agent-status-card"]').first();

        // Trigger button should exist
        const triggerButton = card.getByRole('button', { name: /trigger/i });
        await expect(triggerButton).toBeVisible();
    });
});

test.describe('Responsive Layout', () => {
    test('should adapt grid for mobile viewport', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.goto('/quality/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        // Verify grid exists and has agent cards rendered
        const grid = page.locator('[data-testid="agent-status-grid"]');
        await expect(grid).toBeVisible();

        // Verify agents are still displayed on mobile
        const agentCards = page.locator('[data-testid="agent-status-card"]');
        await expect(agentCards).toHaveCount(5);
    });

    test('should adapt grid for desktop viewport', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto('/quality/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        // Verify grid exists and has agent cards rendered
        const grid = page.locator('[data-testid="agent-status-grid"]');
        await expect(grid).toBeVisible();

        // Verify agents are still displayed on desktop
        const agentCards = page.locator('[data-testid="agent-status-card"]');
        await expect(agentCards).toHaveCount(5);
    });
});
