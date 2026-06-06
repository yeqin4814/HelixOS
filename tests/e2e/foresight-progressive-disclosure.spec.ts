import { expect, test } from "@playwright/test"

test.describe("Foresight Progressive Disclosure", () => {
  test("renders launcher-first foresight surface", async ({ page }) => {
    await page.goto("/evidence-center/foresight?ta=Cardiometabolic&product=Baxtrostat")

    await expect(page.getByText(/what foresight question are you asking\?/i)).toBeVisible()
    await expect(page.getByRole("button", { name: /^Foresight Agent$/i })).toBeVisible()
    await expect(page.getByRole("button", { name: /^Launch$/i })).toBeVisible()
  })

  test("keeps only launcher and pillars without top-shell stage controls", async ({ page }) => {
    await page.goto("/evidence-center/foresight?ta=Cardiometabolic&product=Baxtrostat")

    await expect(page.getByRole("list", { name: /foresight pillars/i })).toBeVisible()
    await expect(page.getByRole("button", { name: /^Signal Intake$/i })).toHaveCount(0)
    await expect(page.getByRole("button", { name: /^Publish memo$/i })).toHaveCount(0)
    await expect(page.getByRole("list", { name: /^Priority signals$/i })).toHaveCount(0)
  })

  test("reveals additional signals and evidence only when requested in signal dashboard subpage", async ({ page }) => {
    await page.goto("/evidence-center/foresight/signal-dashboard")

    await expect(page.getByRole("list", { name: /^Priority signals$/i }).locator("li")).toHaveCount(3)
    await page.getByRole("button", { name: /^Show all signals$/i }).click()
    await expect(page.getByRole("list", { name: /^Priority signals$/i }).locator("li")).toHaveCount(4)

    await expect(page.getByText(/Regulatory briefing packet excerpt flagged endpoint generalizability gaps\./i)).toHaveCount(0)
    await page.getByRole("button", { name: /^View evidence$/i }).first().click()
    await expect(page.getByText(/Regulatory briefing packet excerpt flagged endpoint generalizability gaps\./i)).toBeVisible()
  })

  test("navigates to signal dashboard when clicking the Signal Dashboard tool card", async ({ page }) => {
    await page.goto("/evidence-center/foresight")

    await page.getByRole("link", { name: /Signal Dashboard tool/i }).click()
    await expect(page).toHaveURL(/\/evidence-center\/foresight\/signal-dashboard/)
    await expect(page.getByText(/^Signal Dashboard · Signal Intake$/i)).toBeVisible()
  })

  test("navigates to scenario planning when clicking the Scenario Planning tool card", async ({ page }) => {
    await page.goto("/evidence-center/foresight")

    await page.getByRole("link", { name: /Scenario Planning tool/i }).click()
    await expect(page).toHaveURL(/\/evidence-center\/foresight\/scenario-planning/)
    await expect(page.getByText(/^Scenario Planning · Branch Generation$/i)).toBeVisible()
  })

  test("navigates to evidence foresight when clicking the Evidence Foresight tool card", async ({ page }) => {
    await page.goto("/evidence-center/foresight")

    await page.getByRole("link", { name: /Evidence Foresight tool/i }).click()
    await expect(page).toHaveURL(/\/evidence-center\/foresight\/evidence-foresight/)
    await expect(page.getByText(/^Evidence Foresight · Executive Memo$/i)).toBeVisible()
  })

  test("navigates to calibration roundtable when clicking the Calibration Roundtable tool card", async ({ page }) => {
    await page.goto("/evidence-center/foresight")

    await page.getByRole("link", { name: /Calibration Roundtable tool/i }).click()
    await expect(page).toHaveURL(/\/evidence-center\/foresight\/calibration-roundtable/)
    await expect(page.getByText(/^Calibration Roundtable · Prediction Ledger$/i)).toBeVisible()
  })

  test("reveals branch assumptions and uncertainty only when requested in scenario planning subpage", async ({ page }) => {
    await page.goto("/evidence-center/foresight/scenario-planning")

    await expect(page.getByText(/^Fast Coverage Stabilization$/i)).toHaveCount(0)

    await page.getByRole("button", { name: /^Select seed$/i }).first().click()
    await page.getByRole("button", { name: /^Generate branch set$/i }).click()

    await expect(page.getByText(/^Fast Coverage Stabilization$/i)).toBeVisible()
    await expect(page.getByText(/Payer policy language stays directionally stable for the next two cycles\./i)).toHaveCount(0)
    await expect(page.getByText(/Confidence band: 68%/i)).toHaveCount(0)

    await page.getByRole("button", { name: /^Refine assumptions$/i }).first().click()
    await page.getByRole("button", { name: /^Show uncertainty$/i }).first().click()

    await expect(page.getByText(/Payer policy language stays directionally stable for the next two cycles\./i)).toBeVisible()
    await expect(page.getByText(/Confidence band: 68%/i)).toBeVisible()
  })

  test("reveals memo rationale and dissent only when requested in evidence foresight subpage", async ({ page }) => {
    await page.goto("/evidence-center/foresight/evidence-foresight")

    await expect(page.getByText(/^Executive memo draft$/i)).toHaveCount(0)

    await page.getByRole("button", { name: /^Select signal$/i }).first().click()
    await page.getByRole("button", { name: /^Generate memo draft$/i }).click()

    await expect(page.getByText(/^Executive memo draft$/i)).toBeVisible()
    await expect(page.getByText(/Rationale pack:/i)).toHaveCount(0)
    await expect(page.getByText(/Dissenting view:/i)).toHaveCount(0)

    await page.getByRole("button", { name: /^Show rationale$/i }).click()
    await page.getByRole("button", { name: /^Show dissent$/i }).click()

    await expect(page.getByText(/Rationale pack:/i)).toBeVisible()
    await expect(page.getByText(/Dissenting view:/i)).toBeVisible()
  })

  test("reveals expiry and falsification details only when requested in calibration roundtable subpage", async ({ page }) => {
    await page.goto("/evidence-center/foresight/calibration-roundtable")

    await expect(page.getByText(/^Calibration ledger$/i)).toHaveCount(0)

    await page.getByRole("button", { name: /^Track signal$/i }).first().click()
    await page.getByRole("button", { name: /^Generate calibration log$/i }).click()

    await expect(page.getByText(/^Calibration ledger$/i)).toBeVisible()
    await expect(page.getByText(/Expiry rule:/i)).toHaveCount(0)
    await expect(page.getByText(/Falsification trigger:/i)).toHaveCount(0)

    await page.getByRole("button", { name: /^Show expiry rules$/i }).click()
    await page.getByRole("button", { name: /^Show falsification triggers$/i }).click()

    await expect(page.getByText(/Expiry rule:/i)).toBeVisible()
    await expect(page.getByText(/Falsification trigger:/i)).toBeVisible()
  })
})
