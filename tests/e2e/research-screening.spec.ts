import { expect, test } from '@playwright/test'

async function createNotebook(page: import('@playwright/test').Page) {
  const notebookName = `Screening E2E ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  await page.addInitScript(() => {
    localStorage.setItem('helix_session_unlocked', 'true')
    localStorage.setItem('helix_demo_role', 'scientist')
    localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true')
  })

  await page.goto('/notebook')

  await expect(page.getByTestId('tab-bar')).toBeVisible()
  await expect(page.getByTestId('create-notebook-button')).toBeVisible()

  await page.getByTestId('create-notebook-button').click()
  await page.getByPlaceholder('E.g. Precision Oncology Hub').fill(notebookName)
  await page.getByPlaceholder('Describe the research objective...').fill('Screening browser validation notebook')
  await page.getByRole('button', { name: 'Start Research' }).click()

  await expect(page.locator('[data-testid^="notebook-item-"]', { hasText: notebookName }).first()).toBeVisible()

  return notebookName
}

test.describe('Research Notebook screening workflow', () => {
  test.describe.configure({ mode: 'serial' })

  test('creates a notebook and shows the screening empty state inside the Review tab', async ({ page }) => {
    await createNotebook(page)

    await page.getByTestId('tab-review').click()

    await expect(page.getByTestId('screening-surface-empty')).toBeVisible()
    await expect(page.getByText('No screening decisions yet')).toBeVisible()
    await expect(page.getByText('Notebook Evidence Repository')).toBeVisible()
  })

  test('preserves the active notebook while switching between Review and Synthesize', async ({ page }) => {
    const notebookName = await createNotebook(page)

    await page.getByTestId('tab-review').click()
    await expect(page.getByTestId('screening-surface-empty')).toBeVisible()

    await page.getByTestId('tab-synthesize').click()
    await expect(page.getByText('Meta-Synthesis')).toBeVisible()

    await page.getByTestId('tab-review').click()
    await expect(page.getByTestId('screening-surface-empty')).toBeVisible()
    await expect(page.locator('[data-testid^="notebook-item-"]', { hasText: notebookName }).first()).toBeVisible()
  })
})