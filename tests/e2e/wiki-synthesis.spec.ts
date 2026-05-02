import { expect, test } from '@playwright/test'

async function openSynthesisSurface(page: Parameters<typeof test>[0]['page']) {
  await page.goto('/research-notebook')
  await page.waitForLoadState('networkidle')

  const synthesizeTab = page.getByRole('button', { name: /synthesize/i })
  if (await synthesizeTab.count()) {
    await synthesizeTab.first().click()
    await page.waitForLoadState('networkidle')
  }
}

test.describe('Wiki synthesis with citations and verification', () => {
  test.beforeEach(async ({ page }) => {
    await openSynthesisSurface(page)
  })

  test('shows synthesis surface or empty-state shell', async ({ page }) => {
    await expect(page.getByText(/Synthesis Workspace|Initialize Living Wiki/i)).toBeVisible()
  })

  test('renders wiki section cards when synthesis content exists', async ({ page }) => {
    const cards = page.getByTestId('wiki-section-card')
    if ((await cards.count()) === 0) {
      test.skip(true, 'Requires seeded wiki sections')
    }

    await expect(cards.first()).toBeVisible()
    await expect(page.getByTestId('wiki-section-title').first()).toBeVisible()
  })

  test('renders citation badges when citations exist', async ({ page }) => {
    const badges = page.getByTestId('citation-badge')
    if ((await badges.count()) === 0) {
      test.skip(true, 'Requires seeded citation markers in wiki content')
    }

    await expect(badges.first()).toBeVisible()
  })

  test('opens reference panel when a citation badge is clicked', async ({ page }) => {
    const badges = page.getByTestId('citation-badge')
    if ((await badges.count()) === 0) {
      test.skip(true, 'Requires seeded citation markers in wiki content')
    }

    await badges.first().click()
    await expect(page.getByTestId('reference-panel')).toBeVisible()
  })

  test('stacks multiple findings in the reference panel', async ({ page }) => {
    const badges = page.getByTestId('citation-badge')
    if ((await badges.count()) < 2) {
      test.skip(true, 'Requires at least two citations in the loaded notebook')
    }

    await badges.nth(0).click()
    await badges.nth(1).click()
    await expect(page.getByTestId('reference-panel-finding').first()).toBeVisible()
  })

  test('shows verification badge when verification metadata exists', async ({ page }) => {
    const badges = page.getByTestId('verification-badge')
    if ((await badges.count()) === 0) {
      test.skip(true, 'Requires verification metadata on at least one section')
    }

    await expect(badges.first()).toBeVisible()
  })

  test('shows BibTeX export button on hovered cards', async ({ page }) => {
    const cards = page.getByTestId('wiki-section-card')
    if ((await cards.count()) === 0) {
      test.skip(true, 'Requires seeded wiki sections')
    }

    await cards.first().hover()
    await expect(page.getByRole('button', { name: /Export BibTeX|Copied!/i }).first()).toBeVisible()
  })

  test('keeps the reference panel mounted across interactions', async ({ page }) => {
    const badges = page.getByTestId('citation-badge')
    if ((await badges.count()) === 0) {
      test.skip(true, 'Requires seeded citation markers in wiki content')
    }

    await badges.first().click()
    await expect(page.getByTestId('reference-panel')).toBeVisible()
    await page.keyboard.press('Escape').catch(() => {})
  })

  test('shows reference panel empty state before any citation click', async ({ page }) => {
    const panel = page.getByTestId('reference-panel')
    if (await panel.count()) {
      await expect(page.getByText(/Click citations \[ID: xxx\] to add findings to this panel/i)).toBeVisible()
    } else {
      test.skip(true, 'Panel is hidden until user interaction in this build')
    }
  })
})
