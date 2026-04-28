import { chromium, Browser, BrowserContext } from 'playwright';
import axios from 'axios';

const STEEL_API_KEY = process.env.STEEL_API_KEY || 'ye85512-helix-steel';
const STEEL_CDP_URL = process.env.STEEL_CDP_URL || 'ws://100.102.193.58:9223';
const STEEL_API_URL = process.env.STEEL_API_URL || 'http://100.102.193.58:3002';

export interface SteelSessionOptions {
  useProxy?: boolean;
  solveCaptcha?: boolean;
  sessionTimeout?: number;
  userAgent?: string;
}

/**
 * Connect to the remote Steel Browser instance using CDP.
 * Implements dynamic discovery via /json/version to avoid 404s on static ports.
 */
export async function getSteelBrowser(): Promise<Browser> {
  const cdpBase = STEEL_CDP_URL.replace('ws://', 'http://');
  console.log(`[Steel] Probing remote browser at ${cdpBase}/json/version...`);
  
  let finalCdpUrl = STEEL_CDP_URL;
  try {
    const versionRes = await axios.get(`${cdpBase}/json/version`, { timeout: 2000 });
    if (versionRes.data && versionRes.data.webSocketDebuggerUrl) {
      finalCdpUrl = versionRes.data.webSocketDebuggerUrl;
      const port = new URL(STEEL_CDP_URL).port || '9223';
      const blackwellIp = '100.102.193.58';
      
      // Rewrite internal IP and ensure port is correct
      if (finalCdpUrl.includes('0.0.0.0') || finalCdpUrl.includes('localhost')) {
          finalCdpUrl = finalCdpUrl.replace(/0\.0\.0\.0|localhost/, blackwellIp);
      }
      
      // If the discovered URL is missing the port (often happens in docker), add it back
      const discoveredUrl = new URL(finalCdpUrl);
      if (!discoveredUrl.port) {
          discoveredUrl.port = port;
          finalCdpUrl = discoveredUrl.toString();
      }
      
      console.log(`[Steel] Discovered dynamic CDP URL: ${finalCdpUrl}`);
    }
  } catch (e) {
    console.warn(`[Steel] Discovery probe failed, falling back to static URL: ${finalCdpUrl}`);
  }

  try {
    const browser = await chromium.connectOverCDP(finalCdpUrl);
    return browser;
  } catch (error) {
    console.error(`[Steel] Failed to connect to remote browser at ${finalCdpUrl}:`, error);
    throw error;
  }
}

/**
 * Create a specialized session via the Steel REST API.
 * This is useful for tasks requiring proxies or CAPTCHA solving.
 */
export async function createSteelSession(options: SteelSessionOptions = {}) {
  console.log(`[Steel] Creating specialized session at ${STEEL_API_URL}...`);
  try {
    const response = await axios.post(`${STEEL_API_URL}/v1/sessions`, options, {
      headers: {
        'x-api-key': STEEL_API_KEY,
        'Content-Type': 'application/json'
      }
    });
    
    const session = response.data;
    // Rewrite internal URLs to use the external IP/Port if needed
    const blackwellIp = '100.102.193.58';
    if (session.websocketUrl && (session.websocketUrl.includes('0.0.0.0') || session.websocketUrl.includes('localhost'))) {
        session.websocketUrl = session.websocketUrl.replace(/0\.0\.0\.0|localhost/, blackwellIp).replace(':3000', ':3002');
    }
    
    return session;
  } catch (error) {
    console.error(`[Steel] Failed to create session:`, error);
    throw error;
  }
}

/**
 * Helper to get a page from a new remote browser connection.
 */
export async function getSteelPage() {
  const browser = await getSteelBrowser();
  const context = browser.contexts()[0] || await browser.newContext();
  const page = await context.newPage();
  return { page, browser, context };
}
