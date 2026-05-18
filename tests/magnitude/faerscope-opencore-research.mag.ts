import { test } from 'magnitude-test'

const TARGET_URL =
  'https://faerscope.org/?drug=spironolactone&from=20230510&to=20260510'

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

    const tables = Array.from(document.querySelectorAll('table'))
      .filter(visible)
      .map((table) => {
        const headers = Array.from(table.querySelectorAll('th'))
          .map(text)
          .filter(Boolean)
          .slice(0, 12)
        const firstRows = Array.from(table.querySelectorAll('tr'))
          .slice(1, 5)
          .map((row) =>
            Array.from(row.querySelectorAll('td,th'))
              .map(text)
              .filter(Boolean)
              .slice(0, 8),
          )
          .filter((row) => row.length > 0)

        return { headers, firstRows }
      })
      .slice(0, 6)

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
      tables,
      bodyText: (document.body.innerText || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 5000),
    }
  })
}

test(
  'research faerscope opencore spironolactone signal workspace',
  { url: TARGET_URL },
  async (agent) => {
    await agent.nav(TARGET_URL)
    await agent.page.waitForLoadState('domcontentloaded')

    await agent.check(
      'the current page is a FAERS signal-analysis workspace for spironolactone and not a generic marketing page',
    )

    const initialSurface = await captureVisibleSurface(agent.page)
    console.log(
      'FAERSCOPE_SPIRONOLACTONE_SURFACE=' +
        JSON.stringify(initialSurface, null, 2),
    )

    await agent.check(
      'the page exposes enough visual evidence to identify which outputs are likely powered by raw openFDA counts versus derived signal detection metrics such as PRR, ROR, IC, p-values, FDR, or time-series trend analysis',
    )
  },
)