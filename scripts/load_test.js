const { chromium } = require('playwright');

(async () => {
    console.log("Starting Enterprise Concurrency Audit...");
    const browser = await chromium.launch({ headless: true });
    const PARALLEL_SESSIONS = 10;

    console.log(`Simulating ${PARALLEL_SESSIONS} concurrent sessions...`);

    const startTime = Date.now();
    const promises = Array.from({ length: PARALLEL_SESSIONS }).map(async (_, i) => {
        try {
            const context = await browser.newContext();
            const page = await context.newPage();

            // Start navigation and measure time
            const reqStart = Date.now();
            const response = await page.goto('http://localhost:3000/command-center', { waitUntil: 'domcontentloaded' });

            const ttfb = Date.now() - reqStart;

            // Get performance timings
            const timings = await page.evaluate(() => {
                const nav = performance.getEntriesByType("navigation")[0];
                return {
                    fetchStart: nav.fetchStart,
                    responseStart: nav.responseStart,
                    domInteractive: nav.domInteractive,
                };
            });

            const actualTTFB = timings.responseStart - timings.fetchStart;

            await context.close();
            return {
                id: i,
                status: response.status(),
                ttfbMs: Math.round(actualTTFB),
                totalMs: ttfb
            };
        } catch (e) {
            return { id: i, error: e.message };
        }
    });

    const results = await Promise.all(promises);
    const endTime = Date.now();

    console.log("\n--- AUDIT RESULTS ---");
    const successes = results.filter(r => r.status === 200);
    const errors = results.filter(r => r.error);

    console.log(`Total Requests: ${PARALLEL_SESSIONS}`);
    console.log(`Successful: ${successes.length}`);
    console.log(`Errors: ${errors.length}`);

    if (successes.length > 0) {
        const avgTtfb = successes.reduce((acc, curr) => acc + curr.ttfbMs, 0) / successes.length;
        const avgTotal = successes.reduce((acc, curr) => acc + curr.totalMs, 0) / successes.length;
        console.log(`Average TTFB: ${Math.round(avgTtfb)}ms`);
        console.log(`Average Interactive Time: ${Math.round(avgTotal)}ms`);
        console.log(`Total Execution Time: ${endTime - startTime}ms`);
    }

    if (errors.length > 0) {
        console.error("Errors encountered:", errors);
    }

    await browser.close();
})();
