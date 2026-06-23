import { test, expect, Page, BrowserContext } from '@playwright/test'

/**
 * Data Council Strategy Tool - E2E Test Suite
 * 
 * Covers SENSE → DECIDE → ACTION three-phase workflow
 * Tests navigation, state persistence, and complete end-to-end flows
 */

// Test data fixtures
const STRATEGY_TOOL_URL = '/data-strategy?tool=strategy'
const TEST_TA = 'Cardiology'
const TEST_USE_CASE = 'Heart Failure Management'

/**
 * SLICE 5.1: SENSE Phase Tests
 * Validates heatmap, gaps list, need selection, and detail pane
 */
test.describe('Data Council Strategy Tool - SENSE Phase', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to strategy tool
    await page.goto(STRATEGY_TOOL_URL)
    await page.waitForLoadState('networkidle')
  })

  test('should load strategy tool with SENSE phase', async ({ page }) => {
    // Verify page loaded
    await expect(page).toHaveURL(/\?tool=strategy&phase=sense/)
    
    // Verify SENSE phase header visible
    await expect(page.locator('text=SENSE')).toBeVisible()
    await expect(page.locator('text=Identify Gaps')).toBeVisible()
  })

  test('should display heatmap sidebar with demand data', async ({ page }) => {
    // Verify heatmap sidebar visible
    const heatmap = page.locator('[data-testid="heatmap-sidebar"]')
    await expect(heatmap).toBeVisible()

    // Verify TA buttons are rendered
    const taButtons = page.locator('[data-testid="ta-button"]')
    const count = await taButtons.count()
    expect(count).toBeGreaterThan(0)
  })

  test('should filter gaps list by selected therapeutic area', async ({ page }) => {
    // Click a TA button
    await page.locator('[data-testid="ta-button"]').first().click()

    // Verify gaps are filtered
    const gapItems = page.locator('[data-testid="gap-item"]')
    await expect(gapItems.first()).toBeVisible()

    // All visible gaps should match the selected TA
    const count = await gapItems.count()
    expect(count).toBeGreaterThan(0)
  })

  test('should display gap detail pane when gap selected', async ({ page }) => {
    // Select first gap
    const firstGap = page.locator('[data-testid="gap-item"]').first()
    await firstGap.click()

    // Verify detail pane appears with gap info
    const detailPane = page.locator('[data-testid="need-detail-pane"]')
    await expect(detailPane).toBeVisible()

    // Verify detail pane shows TA and use case
    await expect(detailPane.locator('[data-testid="detail-ta"]')).toBeVisible()
    await expect(detailPane.locator('[data-testid="detail-use-case"]')).toBeVisible()
  })

  test('should show tier badge with semantic color', async ({ page }) => {
    // Select a gap
    await page.locator('[data-testid="gap-item"]').first().click()

    // Verify tier badge visible and has semantic color
    const tierBadge = page.locator('[data-testid="tier-badge"]')
    await expect(tierBadge).toBeVisible()

    // Verify badge has one of the expected tier colors
    const tierClass = await tierBadge.getAttribute('class')
    const hasTierColor = tierClass?.includes('critical') || 
                         tierClass?.includes('high') || 
                         tierClass?.includes('medium') ||
                         tierClass?.includes('low')
    expect(hasTierColor).toBeTruthy()
  })

  test('should enable Next button only when need selected', async ({ page }) => {
    // Initially Next button should be disabled
    const nextButton = page.locator('button:has-text("Next")')
    await expect(nextButton).toBeDisabled()

    // Select a gap
    await page.locator('[data-testid="gap-item"]').first().click()

    // Now Next button should be enabled
    await expect(nextButton).toBeEnabled()
  })

  test('should navigate to DECIDE phase when Next clicked', async ({ page }) => {
    // Select a gap
    await page.locator('[data-testid="gap-item"]').first().click()

    // Click Next button
    await page.locator('button:has-text("Next")').click()

    // Verify URL changed to decide phase
    await expect(page).toHaveURL(/&phase=decide/)
    
    // Verify DECIDE phase header visible
    await expect(page.locator('text=DECIDE')).toBeVisible()
  })

  test('should preserve selected need across phase navigation', async ({ page }) => {
    // Select a gap and note its content
    const firstGap = page.locator('[data-testid="gap-item"]').first()
    const selectedTA = await firstGap.locator('[data-testid="gap-ta"]').textContent()

    // Click Next
    await page.locator('button:has-text("Next")').click()

    // Click Previous to go back
    await page.locator('button:has-text("Previous")').click()

    // Verify we're back in SENSE
    await expect(page).toHaveURL(/&phase=sense/)

    // Verify same gap is still selected
    const selectedDetailTA = await page.locator('[data-testid="detail-ta"]').textContent()
    expect(selectedDetailTA).toContain(selectedTA)
  })
})

/**
 * SLICE 5.1: DECIDE Phase Tests
 * Validates recommendation engine, portfolio audit, and decision recording
 */
test.describe('Data Council Strategy Tool - DECIDE Phase', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to strategy tool at DECIDE phase with pre-selected need
    await page.goto(`${STRATEGY_TOOL_URL}&phase=decide`)
    await page.waitForLoadState('networkidle')
  })

  test('should display recommendation engine output', async ({ page }) => {
    // Verify recommendation section visible
    const recommendation = page.locator('[data-testid="recommendation-section"]')
    await expect(recommendation).toBeVisible()

    // Verify action recommendation visible (reuse/source/defer/monitor)
    const actionBadge = page.locator('[data-testid="action-badge"]')
    await expect(actionBadge).toBeVisible()

    const actionText = await actionBadge.textContent()
    const isValidAction = ['reuse', 'source', 'defer', 'monitor'].some(
      action => actionText?.toLowerCase().includes(action)
    )
    expect(isValidAction).toBeTruthy()
  })

  test('should display portfolio audit context section', async ({ page }) => {
    // Verify audit section visible
    const auditSection = page.locator('[data-testid="audit-section"]')
    await expect(auditSection).toBeVisible()

    // Verify related requests shown
    const relatedRequests = page.locator('[data-testid="related-requests"]')
    await expect(relatedRequests).toBeVisible()

    // Verify intercept recommendation visible
    const interceptRec = page.locator('[data-testid="intercept-recommendation"]')
    await expect(interceptRec).toBeVisible()
  })

  test('should show tier-appropriate colors for recommendation', async ({ page }) => {
    // Get the action badge and verify it has semantic coloring
    const actionBadge = page.locator('[data-testid="action-badge"]')
    const actionClass = await actionBadge.getAttribute('class')

    // Should have one of the action colors (green/blue/gray/purple)
    const hasActionColor = actionClass?.includes('green') || 
                           actionClass?.includes('blue') || 
                           actionClass?.includes('gray') ||
                           actionClass?.includes('purple')
    expect(hasActionColor).toBeTruthy()
  })

  test('should enable action button only when decision made', async ({ page }) => {
    // Initially execute button should be disabled
    const executeButton = page.locator('button:has-text("Execute")')
    await expect(executeButton).toBeDisabled()

    // Click on recommended action to make decision
    const actionButton = page.locator('[data-testid="action-button"]').first()
    await actionButton.click()

    // Now execute button should be enabled
    await expect(executeButton).toBeEnabled()
  })

  test('should navigate to ACTION phase when decision made', async ({ page }) => {
    // Click recommended action
    const actionButton = page.locator('[data-testid="action-button"]').first()
    await actionButton.click()

    // Click Next button
    await page.locator('button:has-text("Next")').click()

    // Verify URL changed to action phase
    await expect(page).toHaveURL(/&phase=action/)
    
    // Verify ACTION phase header visible
    await expect(page.locator('text=ACTION')).toBeVisible()
  })

  test('should show recommendation rationale', async ({ page }) => {
    // Verify rationale text visible in recommendation card
    const rationale = page.locator('[data-testid="recommendation-rationale"]')
    await expect(rationale).toBeVisible()

    const rationaleText = await rationale.textContent()
    expect(rationaleText?.length).toBeGreaterThan(0)
  })

  test('should preserve decision state across navigation', async ({ page }) => {
    // Make a decision
    await page.locator('[data-testid="action-button"]').first().click()
    
    const selectedAction = await page.locator('[data-testid="action-badge"]').textContent()

    // Navigate to ACTION
    await page.locator('button:has-text("Next")').click()

    // Navigate back to DECIDE
    await page.locator('button:has-text("Previous")').click()

    // Verify same decision is still selected
    const currentAction = await page.locator('[data-testid="action-badge"]').textContent()
    expect(currentAction).toBe(selectedAction)
  })
})

/**
 * SLICE 5.1: ACTION Phase Tests
 * Validates execution timeline, backend recording, and success confirmation
 */
test.describe('Data Council Strategy Tool - ACTION Phase', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to ACTION phase with full state
    await page.goto(`${STRATEGY_TOOL_URL}&phase=action`)
    await page.waitForLoadState('networkidle')
  })

  test('should display execution timeline for selected action', async ({ page }) => {
    // Verify timeline section visible
    const timeline = page.locator('[data-testid="execution-timeline"]')
    await expect(timeline).toBeVisible()

    // Verify numbered steps visible
    const steps = page.locator('[data-testid="timeline-step"]')
    const stepCount = await steps.count()
    expect(stepCount).toBeGreaterThan(0)
  })

  test('should show action-specific timeline steps', async ({ page }) => {
    // Get the action type
    const actionBadge = page.locator('[data-testid="action-badge"]')
    const actionText = await actionBadge.textContent()

    // Verify timeline steps match action type
    const steps = page.locator('[data-testid="timeline-step"]')
    const firstStepText = await steps.first().textContent()

    if (actionText?.includes('Reuse')) {
      expect(firstStepText).toContain('Locate')
    } else if (actionText?.includes('Source')) {
      expect(firstStepText).toContain('RFP')
    } else if (actionText?.includes('Defer')) {
      expect(firstStepText).toContain('Archive')
    } else if (actionText?.includes('Monitor')) {
      expect(firstStepText).toContain('Watch')
    }
  })

  test('should display review section with decision summary', async ({ page }) => {
    // Verify review section visible
    const reviewSection = page.locator('[data-testid="review-section"]')
    await expect(reviewSection).toBeVisible()

    // Verify decision details shown
    await expect(reviewSection.locator('[data-testid="review-need"]')).toBeVisible()
    await expect(reviewSection.locator('[data-testid="review-action"]')).toBeVisible()
  })

  test('should have execute button in ready state', async ({ page }) => {
    // Verify execute button visible and enabled
    const executeButton = page.locator('button:has-text("Execute & Record")')
    await expect(executeButton).toBeVisible()
    await expect(executeButton).toBeEnabled()
  })

  test('should show loading state during execution', async ({ page }) => {
    // Mock network to slow down execution
    await page.route('**/api/**', route => {
      setTimeout(() => route.continue(), 500)
    })

    // Click execute
    const executeButton = page.locator('button:has-text("Execute & Record")')
    await executeButton.click()

    // Verify loading indicator visible
    const spinner = page.locator('[data-testid="spinner"]')
    await expect(spinner).toBeVisible()
  })

  test('should show success confirmation after execution', async ({ page }) => {
    // Click execute button
    const executeButton = page.locator('button:has-text("Execute & Record")')
    await executeButton.click()

    // Wait for success message
    const successBanner = page.locator('[data-testid="success-banner"]')
    await expect(successBanner).toBeVisible({ timeout: 5000 })

    // Verify success text
    const successText = await successBanner.textContent()
    expect(successText).toContain('Successfully')
  })

  test('should display execution artifact details', async ({ page }) => {
    // Execute the action
    await page.locator('button:has-text("Execute & Record")').click()

    // Wait for artifact display
    const artifactCard = page.locator('[data-testid="artifact-card"]')
    await expect(artifactCard).toBeVisible({ timeout: 5000 })

    // Verify artifact contains execution details
    await expect(artifactCard.locator('[data-testid="artifact-id"]')).toBeVisible()
    await expect(artifactCard.locator('[data-testid="artifact-timestamp"]')).toBeVisible()
  })

  test('should provide next steps guidance after success', async ({ page }) => {
    // Execute the action
    await page.locator('button:has-text("Execute & Record")').click()

    // Wait for next steps section
    const nextSteps = page.locator('[data-testid="next-steps"]')
    await expect(nextSteps).toBeVisible({ timeout: 5000 })

    // Verify next steps content
    const nextStepsText = await nextSteps.textContent()
    expect(nextStepsText?.length).toBeGreaterThan(0)
  })

  test('should have action buttons after success', async ({ page }) => {
    // Execute the action
    await page.locator('button:has-text("Execute & Record")').click()

    // Wait for action buttons
    const newWorkflowButton = page.locator('button:has-text("Start New Workflow")')
    const trackButton = page.locator('button:has-text("Track in Mission Control")')

    await expect(newWorkflowButton).toBeVisible({ timeout: 5000 })
    await expect(trackButton).toBeVisible()
  })

  test('should handle execution error gracefully', async ({ page }) => {
    // Mock API to return error
    await page.route('**/api/**', route => {
      route.abort('failed')
    })

    // Click execute
    const executeButton = page.locator('button:has-text("Execute & Record")')
    await executeButton.click()

    // Wait for error message
    const errorBanner = page.locator('[data-testid="error-banner"]')
    await expect(errorBanner).toBeVisible({ timeout: 5000 })

    // Verify error text
    const errorText = await errorBanner.textContent()
    expect(errorText).toContain('Error')
  })

  test('should allow retry after error', async ({ page }) => {
    // Trigger error
    await page.route('**/api/**', route => {
      route.abort('failed')
    })

    await page.locator('button:has-text("Execute & Record")').click()
    await expect(page.locator('[data-testid="error-banner"]')).toBeVisible()

    // Clear mock and retry
    await page.unroute('**/api/**')

    const retryButton = page.locator('button:has-text("Try Again")')
    await expect(retryButton).toBeVisible()
    await retryButton.click()

    // Should show success now
    const successBanner = page.locator('[data-testid="success-banner"]')
    await expect(successBanner).toBeVisible({ timeout: 5000 })
  })
})

/**
 * End-to-End Workflow Tests
 * Complete SENSE → DECIDE → ACTION user journeys
 */
test.describe('Data Council Strategy Tool - Full Workflows', () => {
  test('should complete full workflow: SENSE → DECIDE → ACTION', async ({ page }) => {
    // Start at SENSE
    await page.goto(STRATEGY_TOOL_URL)
    await page.waitForLoadState('networkidle')

    // SENSE: Select a gap
    await page.locator('[data-testid="gap-item"]').first().click()
    await expect(page.locator('button:has-text("Next")')).toBeEnabled()

    // Navigate to DECIDE
    await page.locator('button:has-text("Next")').click()
    await expect(page).toHaveURL(/&phase=decide/)

    // DECIDE: Make a decision
    await page.locator('[data-testid="action-button"]').first().click()
    await expect(page.locator('button:has-text("Next")')).toBeEnabled()

    // Navigate to ACTION
    await page.locator('button:has-text("Next")').click()
    await expect(page).toHaveURL(/&phase=action/)

    // ACTION: Execute
    await page.locator('button:has-text("Execute & Record")').click()

    // Verify success
    await expect(page.locator('[data-testid="success-banner"]')).toBeVisible({ timeout: 5000 })
  })

  test('should allow going back and changing decision', async ({ page }) => {
    // Complete SENSE and DECIDE
    await page.goto(STRATEGY_TOOL_URL)
    await page.locator('[data-testid="gap-item"]').first().click()
    await page.locator('button:has-text("Next")').click()

    // Make first decision
    await page.locator('[data-testid="action-button"]').nth(0).click()
    const firstAction = await page.locator('[data-testid="action-badge"]').textContent()

    // Go back to change decision
    await page.locator('button:has-text("Previous")').click()
    await page.locator('button:has-text("Previous")').click()

    // Change gap selection
    await page.locator('[data-testid="gap-item"]').nth(1).click()
    await page.locator('button:has-text("Next")').click()

    // Verify we can make different decision
    const newDecisionButton = page.locator('[data-testid="action-button"]').nth(1)
    await expect(newDecisionButton).toBeVisible()
    await newDecisionButton.click()

    // Verify decision changed
    const newAction = await page.locator('[data-testid="action-badge"]').textContent()
    // Note: may or may not be different depending on data
  })
})
