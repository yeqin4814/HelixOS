import { test } from 'magnitude-test'

// Browser research brief for comparing Elicit's signed-in research workflow
// against Helix Safety Discovery, Review, and Reports.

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
        .slice(0, 2000),
    }
  })
}

test(
  'research elicit signed-in UX for safety workspace refactor',
  { url: 'https://elicit.com' },
  async (agent) => {
    await agent.check(
      'the current browser context is already signed in to Elicit and can access the product workspace instead of only a public landing page',
    )

    const homeSurface = await captureVisibleSurface(agent.page)
    console.log(
      'ELICIT_HOME_SURFACE=' + JSON.stringify(homeSurface, null, 2),
    )

    await agent.check(
      'the current page exposes signed-in Elicit home workspace affordances such as workflows, tools, and recent work items',
    )

    await agent.nav(RECENT_AGENT_URL)
    await agent.page.waitForLoadState('domcontentloaded')

    await agent.check(
      'the current page is a research-agent working view that shows synthesis output together with cited sources and sharing or export controls',
    )

    const agentSurface = await captureVisibleSurface(agent.page)
    console.log(
      'ELICIT_AGENT_SURFACE=' + JSON.stringify(agentSurface, null, 2),
    )

    await agent.nav(RECENT_REVIEW_URL)
    await agent.page.waitForLoadState('domcontentloaded')

    await agent.check(
      'the current page is a report or review-oriented evidence workspace with sectioned findings plus controls for paper sources, screening, extraction, and sharing',
    )

    const reviewSurface = await captureVisibleSurface(agent.page)
    console.log(
      'ELICIT_REVIEW_SURFACE=' + JSON.stringify(reviewSurface, null, 2),
    )

    await agent.check(
      'the run has collected enough browser-observed UX evidence to compare Elicit with Helix Safety Discovery, Review, and Reports during a full refactor',
    )
  },
)