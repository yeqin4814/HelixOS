const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('ERROR:', msg.text());
  });
  await page.goto('http://localhost:3000/omop-conversion');
  await page.waitForTimeout(2000);
  await browser.close();
})();
