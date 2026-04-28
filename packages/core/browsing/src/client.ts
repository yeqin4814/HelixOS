import { chromium, Browser, Page } from 'playwright';

export interface BrowsingOptions {
  remote?: boolean;
  apiKey?: string;
  url?: string;
}

export class BrowsingClient {
  private browser: Browser | null = null;

  constructor(private options: BrowsingOptions = {}) {}

  async getBrowser(): Promise<Browser> {
    if (this.browser) return this.browser;

    if (this.options.remote) {
      const steelUrl = this.options.url || 'https://steel.clinivisa.com';
      const apiKey = this.options.apiKey || process.env.STEEL_API_KEY;
      
      this.browser = await chromium.connectOverCDP(`${steelUrl}/connect?apiKey=${apiKey}`);
    } else {
      this.browser = await chromium.launch();
    }

    return this.browser;
  }

  async newPage(): Promise<Page> {
    const browser = await this.getBrowser();
    return await browser.newPage();
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
