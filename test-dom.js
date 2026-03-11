const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/omop-conversion');
  await page.waitForTimeout(2000);
  const body = await page.innerHTML('body');
  console.log(body.includes('type="file"'));
  await browser.close();
})();
