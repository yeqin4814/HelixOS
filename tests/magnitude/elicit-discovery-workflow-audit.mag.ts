import { test } from 'magnitude-test'

const QUERY = 'spironolactone adverse events'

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
      headings: Array.from(document.querySelectorAll('h1,h2,h3,[role="heading"]'))
        .filter(visible)
        .map(text)
        .filter(Boolean)
        .slice(0, 24),
      buttons: Array.from(document.querySelectorAll('button,[role="button"]'))
        .filter(visible)
        .map((element) => ({
          text: text(element).slice(0, 120),
          aria: element.getAttribute('aria-label') || '',
          title: element.getAttribute('title') || '',
        }))
        .filter((item) => item.text || item.aria || item.title)
        .slice(0, 48),
      links: Array.from(document.querySelectorAll('a'))
        .filter(visible)
        .map((element) => ({
          text: text(element).slice(0, 120),
          href: (element as HTMLAnchorElement).href,
        }))
        .filter((item) => item.text || item.href)
        .slice(0, 32),
      inputs: Array.from(document.querySelectorAll('textarea,input,[contenteditable="true"]'))
        .filter(visible)
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          type: element.getAttribute('type') || '',
          aria: element.getAttribute('aria-label') || '',
          placeholder:
            element.getAttribute('placeholder') ||
            element.getAttribute('data-placeholder') || '',
        }))
        .slice(0, 12),
      bodyText: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 3000),
    }
  })
}

async function navigateToUrl(page: {
  goto: (url: string, options?: { waitUntil?: 'domcontentloaded'; timeout?: number }) => Promise<unknown>
  waitForLoadState: (state: 'domcontentloaded' | 'networkidle') => Promise<void>
}, url: string) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 })
  await page.waitForLoadState('domcontentloaded')
}

async function trySubmitQuery(agent: {
  act: (instruction: string) => Promise<void>
  check: (assertion: string) => Promise<void>
  page: {
    waitForLoadState: (state: 'domcontentloaded' | 'networkidle') => Promise<void>
  }
}) {
  await agent.act(
    `Use the main Elicit composer to submit the query "${QUERY}" and wait until the product shows the resulting research workflow, answer, or search results surface for that exact query.`,
  )
  await agent.page.waitForLoadState('domcontentloaded')
  await agent.check(
    'the current page now shows a query-specific Elicit research surface for spironolactone adverse events rather than only the generic home page',
  )
}

test(
  'audit elicit discovery workflow for spironolactone adverse events',
  { url: 'https://elicit.com' },
  async (agent) => {
    await navigateToUrl(agent.page, 'https://elicit.com')

    await agent.check(
      'the current browser context is signed in to Elicit and shows a product home surface with a primary composer or search input',
    )

    const homeSurface = await captureVisibleSurface(agent.page)
    console.log('ELICIT_SPIRONOLACTONE_HOME_SURFACE=' + JSON.stringify(homeSurface, null, 2))

    await trySubmitQuery(agent)

    const querySurface = await captureVisibleSurface(agent.page)
    console.log('ELICIT_SPIRONOLACTONE_QUERY_SURFACE=' + JSON.stringify(querySurface, null, 2))

    await agent.act(
      'From the spironolactone adverse events results surface, open the most prominent next-step or follow-up workflow that helps refine, inspect evidence, or continue the analysis. Prefer the clearest primary action rather than secondary navigation.',
    )
    await agent.page.waitForLoadState('domcontentloaded')

    await agent.check(
      'the current page now shows a deeper follow-up workflow or evidence-focused surface connected to the spironolactone adverse events query',
    )

    const followUpSurface = await captureVisibleSurface(agent.page)
    console.log('ELICIT_SPIRONOLACTONE_FOLLOWUP_SURFACE=' + JSON.stringify(followUpSurface, null, 2))

    await agent.check(
      'the run has collected enough browser-observed evidence about the home composer, query results flow, and follow-up workflow to support a UX audit',
    )
  },
)