import { test } from 'magnitude-test'

const RECENT_AGENT_URL =
  'https://elicit.com/agent/aaf9189b-fc99-44f7-a521-8049302646b7'
const RECENT_REVIEW_URL =
  'https://elicit.com/review/5ad5387c-70c0-4178-8c82-76277a3faf7e'

async function captureVisibleSurface(page: {
  evaluate: <T>(fn: () => T | Promise<T>) => Promise<T>
}) {
  return page.evaluate(() => {
    const visible = (element: Element) => {
      const styles = window.getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      return (
        styles.visibility !== 'hidden' &&
        styles.display !== 'none' &&
        rect.width > 0 &&
        rect.height > 0
      )
    }

    const text = (element: Element) =>
      (element.textContent || '').replace(/\s+/g, ' ').trim()

    return {
      url: window.location.href,
      title: document.title,
      headings: Array.from(
        document.querySelectorAll('h1,h2,h3,[role="heading"]'),
      )
        .filter(visible)
        .map(text)
        .filter(Boolean)
        .slice(0, 24),
      buttons: Array.from(
        document.querySelectorAll('button,[role="button"]'),
      )
        .filter(visible)
        .map((element) => ({
          text: text(element).slice(0, 120),
          aria: element.getAttribute('aria-label') || '',
          title: element.getAttribute('title') || '',
        }))
        .filter((item) => item.text || item.aria || item.title)
        .slice(0, 40),
      links: Array.from(document.querySelectorAll('a'))
        .filter(visible)
        .map((element) => ({
          text: text(element).slice(0, 120),
          href: (element as HTMLAnchorElement).href,
        }))
        .filter((item) => item.text || item.href)
        .slice(0, 40),
      bodyText: (document.body.innerText || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 2400),
    }
  })
}

async function logSurface(
  agent: {
    page: {
      evaluate: <T>(fn: () => T | Promise<T>) => Promise<T>
      waitForLoadState: (state: 'domcontentloaded') => Promise<void>
      waitForURL: (url: string | RegExp, options?: { timeout?: number }) => Promise<void>
    }
    nav: (url: string) => Promise<void>
  },
  label: string,
  url?: string,
) {
  if (url) {
    await agent.nav(url)
    await agent.page.waitForLoadState('domcontentloaded')
    await agent.page.waitForURL(/elicit\.com/, { timeout: 30000 })
  }

  const surface = await captureVisibleSurface(agent.page)
  console.log(`${label}=` + JSON.stringify(surface, null, 2))
}

test(
  'capture signed-in elicit workflow surfaces for reporting',
  { url: 'https://elicit.com' },
  async (agent) => {
    await logSurface(agent, 'ELICIT_HOME_SURFACE')
    await logSurface(agent, 'ELICIT_AGENT_SURFACE', RECENT_AGENT_URL)
    await logSurface(agent, 'ELICIT_REVIEW_SURFACE', RECENT_REVIEW_URL)
  },
)