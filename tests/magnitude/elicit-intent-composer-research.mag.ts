import { test } from 'magnitude-test'

async function captureComposerSurface(page: {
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

    const inputs = Array.from(
      document.querySelectorAll('textarea,input,[contenteditable="true"]'),
    )
      .filter(visible)
      .map((element) => ({
        tag: element.tagName.toLowerCase(),
        aria: element.getAttribute('aria-label') || '',
        placeholder:
          element.getAttribute('placeholder') ||
          element.getAttribute('data-placeholder') || '',
        text: text(element).slice(0, 240),
      }))

    const buttons = Array.from(document.querySelectorAll('button,[role="button"]'))
      .filter(visible)
      .map((element) => ({
        text: text(element).slice(0, 120),
        aria: element.getAttribute('aria-label') || '',
      }))
      .filter((item) => item.text || item.aria)
      .slice(0, 80)

    const chips = Array.from(document.querySelectorAll('button,a,[role="button"],span,div'))
      .filter(visible)
      .map((element) => text(element))
      .filter(Boolean)
      .filter((value) => value.length >= 8 && value.length <= 120)
      .slice(0, 120)

    return {
      url: window.location.href,
      title: document.title,
      inputs,
      buttons,
      chips,
      bodyText: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 3000),
    }
  })
}

test(
  'capture elicit home composer and suggested intent affordances',
  { url: 'https://elicit.com' },
  async (agent) => {
    await agent.nav('https://elicit.com')
    await agent.page.waitForLoadState('domcontentloaded')

    await agent.check(
      'the current page is a signed-in elicit home surface with a primary composer or search input and nearby suggested workflows or prompt affordances',
    )

    const homeSurface = await captureComposerSurface(agent.page)
    console.log('ELICIT_INTENT_COMPOSER_SURFACE=' + JSON.stringify(homeSurface, null, 2))
  },
)