import { test, expect } from '@playwright/test';

/**
 * Sub-Agent Panel Tests
 * 
 * Tests for the SubAgentPanel, AgentStatusCard, and AgentStatusGrid components.
 * Route: /policies/agents (the Quality Center agent surface was removed in M8 —
 * the Quality launcher now hosts a conversational QualityAgentPanel instead).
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
        await page.goto('/policies/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        const sentinelCard = page.locator('[data-testid="agent-status-card"]').filter({ hasText: 'The Sentinel' });

        // Verify the named agent card is rendered
        await expect(sentinelCard).toBeVisible();
    });

    test('should display version number', async ({ page }) => {
        await page.goto('/policies/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        const card = page.locator('[data-testid="agent-status-card"]').first();

        // Version should be visible
        const version = card.locator('[data-testid="agent-version"]');
        await expect(version).toBeVisible();
    });

    test('should have manual trigger button', async ({ page }) => {
        await page.goto('/policies/agents');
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
        await page.goto('/policies/agents');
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
        await page.goto('/policies/agents');
        await expect(page.locator('[data-testid="sub-agent-panel"]')).toBeVisible({ timeout: 15000 });

        // Verify grid exists and has agent cards rendered
        const grid = page.locator('[data-testid="agent-status-grid"]');
        await expect(grid).toBeVisible();

        // Verify agents are still displayed on desktop
        const agentCards = page.locator('[data-testid="agent-status-card"]');
        await expect(agentCards).toHaveCount(5);
    });
});
