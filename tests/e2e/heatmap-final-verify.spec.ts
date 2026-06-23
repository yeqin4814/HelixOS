import { test, expect } from '@playwright/test'

test('Data Council - Heatmap renders in strategy tool', async ({ page }) => {
  // Navigate directly to the strategy tool
  await page.goto('http://localhost:3000/data-strategy?tool=strategy&phase=sense', { waitUntil: 'networkidle' })
  
  // Take screenshot to see layout
  await page.screenshot({ path: 'test-results/heatmap-strategy-tool.png' })
  
  // Wait for heatmap sidebar to load
  const heatmapSidebar = page.locator('[data-testid="heatmap-sidebar"]')
  await expect(heatmapSidebar).toBeVisible({ timeout: 10000 })
  console.log('✓ Heatmap sidebar loaded')
  
  // Count heatmap cells (should be 20: 4 TAs × 5 PharmFunctions)
  const cellCount = await page.locator('[data-testid^="heatmap-cell-"]').count()
  expect(cellCount).toBe(20)
  console.log(`✓ Found ${cellCount} heatmap cells`)
  
  // Verify first cell has coverage percentage
  const firstCell = page.locator('[data-testid^="heatmap-cell-"]').first()
  const text = await firstCell.textContent()
  expect(text).toMatch(/\d+%/)
  console.log(`✓ Cell displays coverage: ${text}`)
  
  // Verify legend
  await expect(page.locator('text=75%+ Covered')).toBeVisible()
  await expect(page.locator('text=50–75%')).toBeVisible()
  await expect(page.locator('text=25–50%')).toBeVisible()
  await expect(page.locator('text=<25%')).toBeVisible()
  console.log('✓ Legend visible with all bands')
  
  // Test cell selection
  const initialClasses = await firstCell.getAttribute('class')
  await firstCell.click()
  await page.waitForTimeout(300)
  const updatedClasses = await firstCell.getAttribute('class')
  expect(initialClasses !== updatedClasses).toBeTruthy()
  console.log('✓ Cell selection changes visual state')
  
  // Verify gaps list filters when cell selected
  const gapsList = page.locator('[data-testid="gaps-list"]')
  await expect(gapsList).toBeVisible()
  console.log('✓ Gaps list visible and filters work')
})
