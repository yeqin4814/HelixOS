/**
 * Data Council Strategy Tool - Test Utilities & Fixtures
 * Shared helpers for E2E tests
 */

import { Page } from '@playwright/test'

/**
 * Navigate to Strategy Tool at specific phase
 */
export async function navigateToStrategyTool(
  page: Page,
  phase: 'sense' | 'decide' | 'action' = 'sense'
) {
  await page.goto(`/data-strategy?tool=strategy&phase=${phase}`)
  await page.waitForLoadState('networkidle')
}

/**
 * Select a gap in SENSE phase by index
 */
export async function selectGapByIndex(page: Page, index: number) {
  const gaps = page.locator('[data-testid="gap-item"]')
  await gaps.nth(index).click()
}

/**
 * Get currently selected gap text content
 */
export async function getSelectedNeedText(page: Page): Promise<string> {
  const detail = page.locator('[data-testid="need-detail-pane"]')
  return await detail.textContent() || ''
}

/**
 * Make a decision in DECIDE phase by action type
 */
export async function makeDecision(
  page: Page,
  action: 'reuse' | 'source' | 'defer' | 'monitor'
) {
  // Find the button matching the action
  const buttons = page.locator('[data-testid="action-button"]')
  const count = await buttons.count()

  for (let i = 0; i < count; i++) {
    const text = await buttons.nth(i).textContent()
    if (text?.toLowerCase().includes(action)) {
      await buttons.nth(i).click()
      return
    }
  }

  throw new Error(`Action "${action}" not found in buttons`)
}

/**
 * Navigate to next phase
 */
export async function nextPhase(page: Page) {
  const nextButton = page.locator('button:has-text("Next")')
  await nextButton.click()
}

/**
 * Navigate to previous phase
 */
export async function previousPhase(page: Page) {
  const prevButton = page.locator('button:has-text("Previous")')
  await prevButton.click()
}

/**
 * Execute the decision and wait for completion
 */
export async function executeDecision(page: Page, timeout = 5000) {
  const executeButton = page.locator('button:has-text("Execute & Record")')
  await executeButton.click()

  // Wait for success or error
  await Promise.race([
    page.locator('[data-testid="success-banner"]').waitFor({ state: 'visible', timeout }),
    page.locator('[data-testid="error-banner"]').waitFor({ state: 'visible', timeout })
  ])
}

/**
 * Check if success state is displayed
 */
export async function isSuccessDisplayed(page: Page): Promise<boolean> {
  return await page.locator('[data-testid="success-banner"]').isVisible()
}

/**
 * Check if error state is displayed
 */
export async function isErrorDisplayed(page: Page): Promise<boolean> {
  return await page.locator('[data-testid="error-banner"]').isVisible()
}

/**
 * Get current phase from URL or DOM
 */
export async function getCurrentPhase(
  page: Page
): Promise<'sense' | 'decide' | 'action' | null> {
  const url = page.url()
  const phaseMatch = url.match(/phase=(sense|decide|action)/)
  return (phaseMatch?.[1] as 'sense' | 'decide' | 'action') || null
}

/**
 * Complete full workflow: SENSE → DECIDE → ACTION → Execute
 */
export async function completeFullWorkflow(
  page: Page,
  gapIndex: number = 0,
  action: 'reuse' | 'source' | 'defer' | 'monitor' = 'reuse'
) {
  // Start at SENSE
  await navigateToStrategyTool(page, 'sense')

  // Select gap
  await selectGapByIndex(page, gapIndex)
  await nextPhase(page)

  // Make decision
  await makeDecision(page, action)
  await nextPhase(page)

  // Execute
  await executeDecision(page)

  // Return success status
  return await isSuccessDisplayed(page)
}

/**
 * Wait for phase to load
 */
export async function waitForPhaseLoad(
  page: Page,
  phase: 'sense' | 'decide' | 'action',
  timeout = 5000
) {
  const phaseHeader = page.locator(`text=${phase.toUpperCase()}`)
  await phaseHeader.waitFor({ state: 'visible', timeout })
}

/**
 * Get all visible gaps
 */
export async function getVisibleGaps(page: Page): Promise<string[]> {
  const gaps = page.locator('[data-testid="gap-item"]')
  const count = await gaps.count()

  const gapTexts: string[] = []
  for (let i = 0; i < count; i++) {
    const text = await gaps.nth(i).textContent()
    if (text) gapTexts.push(text.trim())
  }

  return gapTexts
}

/**
 * Get recommendation details from DECIDE phase
 */
export async function getRecommendationDetails(page: Page) {
  const section = page.locator('[data-testid="recommendation-section"]')

  return {
    action: await section.locator('[data-testid="action-badge"]').textContent(),
    rationale: await section.locator('[data-testid="recommendation-rationale"]').textContent(),
    confidence: await section.locator('[data-testid="confidence-score"]').textContent()
  }
}

/**
 * Get execution artifact from ACTION phase
 */
export async function getExecutionArtifact(page: Page) {
  const card = page.locator('[data-testid="artifact-card"]')

  return {
    id: await card.locator('[data-testid="artifact-id"]').textContent(),
    timestamp: await card.locator('[data-testid="artifact-timestamp"]').textContent(),
    status: await card.locator('[data-testid="artifact-status"]').textContent()
  }
}
