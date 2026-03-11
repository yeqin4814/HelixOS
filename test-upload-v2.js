const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    console.log('PAGE LOG:', msg.text());
  });
  
  page.on('response', response => {
    if (response.url().includes('/api/omop')) {
      console.log('API Response:', response.url(), response.status());
    }
  });

  await page.goto('http://localhost:3000/omop-conversion');
  
  await page.waitForTimeout(1000);
  const fileInput = await page.$('input[type="file"]');
  console.log('Uploading payload...');
  await fileInput.setInputFiles(path.resolve('public/sample_clinical_data.zip'));
  
  await page.waitForTimeout(10000);
  console.log('Checking network traffic...');
  await browser.close();
})();
