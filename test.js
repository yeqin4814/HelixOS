import { chromium } from "playwright";

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("http://localhost:3000/marketplace/datasets/3");
  const detailRequestBtn = page.getByRole('button', { name: 'Request Access' }).first();
  await detailRequestBtn.click();
  await page.getByText('Why do you need access?').waitFor({ state: 'visible' });
  await page.locator('textarea').fill('I need this dataset to complete the Q3 analysis for the Oncology division report.');
  await page.getByRole('button', { name: /Submit Request/ }).click();
  await page.getByText('Analyzing Request...').waitFor({ state: 'visible' });
  console.log("Waiting for result...");
  try {
      await page.waitForResponse(response => response.url().includes('access') && response.status() === 200, { timeout: 30000 });
      console.log("Response complete");
  } catch (e) {
      console.log(e);
  }
  const html = await page.content();
  console.log(html.includes('Access Assistant') ? 'Has assistant' : 'No assistant');
  console.log(html.includes('Escalated') ? 'Escalated' : 'Not Escalated');
  await browser.close();
})();
