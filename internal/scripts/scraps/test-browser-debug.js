const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  await page.goto('http://localhost:3000/omop-conversion');
  const fileInput = await page.$('input[type="file"]');
  if (!fileInput) {
    console.log('Input not found');
  } else {
    console.log('Input found');
  }
  await page.evaluate(() => {
    const i = document.querySelector('input[type="file"]');
    if (i) i.style.display = 'block';
  });
  await page.waitForTimeout(1000);
  const fileInputVisible = await page.$('input[type="file"]');
  await fileInputVisible.setInputFiles('public/sample_clinical_data.zip');
  await page.waitForTimeout(3000);
  await browser.close();
})();
