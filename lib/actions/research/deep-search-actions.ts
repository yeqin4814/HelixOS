"use server"

import crypto from "crypto";
import { getSteelPage } from "@/lib/steel";
import { FindingCard } from "@/types/research";
import { logger } from "@/packages/core/agents/src/voltagent-config";

/**
 * Executes a "Deep Scout" mission using the Steel Browser.
 * This is used for finding information on the live web that isn't indexed in standard APIs.
 */
export async function executeDeepScoutMission(query: string): Promise<{ success: boolean; findings: FindingCard[]; searchTime: number }> {
    const runId = crypto.randomUUID();
    const startTime = Date.now();
    logger.info(`[DEEP-SCOUT][${runId}] Starting deep scout mission for: ${query}`);

    let browser: any;
    const isUrl = /^https?:\/\/[^\s$.?#].[^\s]*$/i.test(query.trim());

    try {
        const { page, browser: steelBrowser } = await getSteelPage();
        browser = steelBrowser;

        const findings: FindingCard[] = [];

        if (isUrl) {
            try {
                logger.info(`[DEEP-SCOUT][${runId}] Direct URL mission: ${query}`);
                await page.goto(query, { waitUntil: 'domcontentloaded', timeout: 60000 });
                const fullContent = await page.evaluate(() => {
                    const selectors = ['article', '.content', '.main', 'main', '#content'];
                    for (const selector of selectors) {
                        const el = document.querySelector(selector);
                        if (el && el.textContent && el.textContent.length > 500) return el.textContent.substring(0, 3000);
                    }
                    return document.body.textContent?.substring(0, 1500) || '';
                });
                findings.push({
                    id: `web_direct_${crypto.randomBytes(4).toString('hex')}`,
                    type: 'web_scout' as any,
                    title: await page.title() || 'Direct URL Source',
                    source: new URL(query).hostname,
                    year: new Date().getFullYear(),
                    relevance: 1.0,
                    findings: fullContent,
                    entities: [],
                    url: query
                });
            } catch (e) {
                logger.warn(`[DEEP-SCOUT][${runId}] Failed direct dive: ${e}`);
            }
        }

        // Step 1: Perform search on DuckDuckGo (less bot-detection than Google)
        const dquery = isUrl ? `related:${query}` : `${query} clinical trials research`;
        const searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(dquery)}&ia=web`;
        logger.info(`[DEEP-SCOUT][${runId}] Navigating to search: ${searchUrl}`);
        
        await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
        
        // Wait for results
        await page.waitForSelector('article[data-testid="result"]', { timeout: 10000 });

        // Step 2: Extract results
        const rawResults = await page.evaluate(() => {
            const items = Array.from(document.querySelectorAll('article[data-testid="result"]')).slice(0, 5);
            return items.map(item => {
                const titleEl = item.querySelector('h2 a');
                const snippetEl = item.querySelector('div[data-result="snippet"]');
                return {
                    title: titleEl?.textContent || 'No Title',
                    url: (titleEl as HTMLAnchorElement)?.href || '',
                    snippet: snippetEl?.textContent || ''
                };
            });
        });

        // Step 3: Deep Dive into top 2 results
        for (const res of rawResults.slice(0, 2)) {
            if (!res.url) continue;
            
            try {
                logger.info(`[DEEP-SCOUT][${runId}] Deep diving into: ${res.url}`);
                await page.goto(res.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
                
                // Extract more content
                const fullContent = await page.evaluate(() => {
                    // Try to find the main article content
                    const selectors = ['article', '.content', '.main', 'main', '#content'];
                    for (const selector of selectors) {
                        const el = document.querySelector(selector);
                        if (el && el.textContent && el.textContent.length > 500) {
                            return el.textContent.substring(0, 2000);
                        }
                    }
                    return document.body.textContent?.substring(0, 1000) || '';
                });

                findings.push({
                    id: `web_${crypto.randomBytes(4).toString('hex')}`,
                    type: 'web_scout' as any,
                    title: res.title,
                    source: new URL(res.url).hostname,
                    year: new Date().getFullYear(),
                    relevance: 0.9,
                    findings: fullContent || res.snippet,
                    entities: [],
                    url: res.url
                });
            } catch (e) {
                logger.warn(`[DEEP-SCOUT][${runId}] Failed to deep dive into ${res.url}: ${e}`);
                // Fallback to snippet
                findings.push({
                    id: `web_${crypto.randomBytes(4).toString('hex')}`,
                    type: 'web_scout' as any,
                    title: res.title,
                    source: new URL(res.url).hostname,
                    year: new Date().getFullYear(),
                    relevance: 0.7,
                    findings: res.snippet,
                    entities: [],
                    url: res.url
                });
            }
        }

        const duration = Date.now() - startTime;
        logger.info(`[DEEP-SCOUT][${runId}] Mission completed in ${duration}ms. Findings: ${findings.length}`);

        return { success: true, findings, searchTime: duration };

    } catch (error: any) {
        logger.error(`[DEEP-SCOUT][${runId}] FAILED: ${error.message}`);
        return { success: false, findings: [], searchTime: Date.now() - startTime };
    } finally {
        if (browser) await browser.close();
    }
}

/**
 * Fetches full text content from a URL using Steel Browser.
 * Useful for when APIs only provide abstracts.
 */
export async function fetchFullTextWithSteel(url: string): Promise<{ success: boolean; content: string }> {
    logger.info(`[STEEL-FETCH] Fetching full text: ${url}`);
    let browser: any;
    try {
        const { page, browser: steelBrowser } = await getSteelPage();
        browser = steelBrowser;

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        
        const content = await page.evaluate(() => {
            // Remove scripts, styles, navs to clean up text
            const toRemove = ['script', 'style', 'nav', 'header', 'footer', 'aside'];
            toRemove.forEach(tag => {
                document.querySelectorAll(tag).forEach(el => el.remove());
            });
            
            return document.body.textContent || '';
        });

        return { success: true, content: content.trim().substring(0, 10000) };
    } catch (error: any) {
        logger.error(`[STEEL-FETCH] Failed: ${error.message}`);
        return { success: false, content: '' };
    } finally {
        if (browser) await browser.close();
    }
}
