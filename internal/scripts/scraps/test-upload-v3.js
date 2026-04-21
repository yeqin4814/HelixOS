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

    await page.waitForTimeout(2000);
    const fileInput = await page.$('input[type="file"]');
    if (!fileInput) {
        console.log("NO FILE INPUT FOUND!");
        await browser.close();
        return;
    }

    console.log('Uploading payload...', path.resolve('public/sample_clinical_data.csv'));
    await fileInput.setInputFiles(path.resolve('public/sample_clinical_data.csv'));

    await page.waitForTimeout(10000);
    console.log('Checking network traffic...');
    await browser.close();
})();
