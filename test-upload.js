const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  page.on('requestfailed', request => console.log('REQ FAILED:', request.url(), request.failure()?.errorText));

  await page.goto('http://localhost:3000/omop-conversion');

  // Wait to load
  await page.waitForTimeout(1000);

  const fileInput = await page.$('input[type="file"]');
  if (!fileInput) {
    console.log('Input not found');
  } else {
    console.log('Input found');
  }

  // Set the file directly to the hidden input
  await fileInput.setInputFiles(path.resolve('public/sample_clinical_data.zip'));
  console.log('File injected!');

  await page.waitForTimeout(3000);
  await browser.close();
})();
