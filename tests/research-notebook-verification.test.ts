import { expect, test } from '@playwright/test'

async function unlockScientistSession(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    localStorage.setItem('helix_session_unlocked', 'true')
    localStorage.setItem('helix_demo_role', 'scientist')
    localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true')
  })
}

async function createNotebook(page: import('@playwright/test').Page) {
  const notebookName = `Verification Notebook ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  await unlockScientistSession(page)
  await page.goto('/notebook')

  await expect(page.getByTestId('tab-bar')).toBeVisible()
  await expect(page.getByTestId('create-notebook-button')).toBeVisible()

  await page.getByTestId('create-notebook-button').click()
  await page.getByPlaceholder('E.g. Precision Oncology Hub').fill(notebookName)
  await page.getByPlaceholder('Describe the research objective...').fill('Production verification notebook for Phase 7 release checks')
  await page.getByRole('button', { name: 'Start Research' }).click()

  await expect(page.locator('[data-testid^="notebook-item-"]', { hasText: notebookName }).first()).toBeVisible()

  return notebookName
}

test.describe('Research Notebook production verification', () => {
  test.describe.configure({ mode: 'serial' })

  test('creates a new notebook and persists it in the active sidebar', async ({ page }) => {
    const notebookName = await createNotebook(page)

    await expect(page.locator('[data-testid^="notebook-item-"]', { hasText: notebookName }).first()).toBeVisible()
    await expect(page.getByTestId('tab-discover')).toBeVisible()
  })

  test('preserves the active notebook while switching Discover, Review, and Synthesize', async ({ page }) => {
    const notebookName = await createNotebook(page)

    await expect(page.getByTestId('discover-search-input')).toBeVisible()

    await page.getByTestId('tab-review').click()
    await expect(page.getByTestId('screening-surface-empty')).toBeVisible()

    await page.getByTestId('tab-synthesize').click()
    await expect(page.getByText('Meta-Synthesis')).toBeVisible()

    await page.getByTestId('tab-discover').click()
    await expect(page.getByTestId('discover-search-input')).toBeVisible()
    await expect(page.locator('[data-testid^="notebook-item-"]', { hasText: notebookName }).first()).toBeVisible()
  })
})
