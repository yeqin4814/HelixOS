# Magnitude Workflows

This folder contains repo-local Magnitude cases for browser research and visual validation.

## Reusable signed-in product research workflow

Use this pattern when you need browser-grounded UX findings from a live signed-in product session.

1. Attach Magnitude to an existing logged-in browser through CDP.
2. Start from a stable signed-in landing page.
3. Avoid open-ended `agent.act()` prompts for broad research planning.
4. Prefer deterministic navigation to known pages and capture the visible surface directly from the DOM.
5. Use `agent.check()` for narrow assertions about the current page instead of asking the planner to infer an entire workflow.

## Why this pattern

The Elicit research case passed only after switching from planner-heavy `act()` prompts to a deterministic pattern based on:

- `agent.nav()` to stable URLs
- `agent.page.waitForLoadState('domcontentloaded')`
- page-surface capture through `agent.page.evaluate()`
- narrow `agent.check()` assertions after each navigation step

This reduces failures like `Error planning actions: No actions generated` on complex signed-in apps.

## Recommended structure

```ts
import { test } from 'magnitude-test'

async function captureVisibleSurface(page) {
  return page.evaluate(() => {
    // capture headings, buttons, links, and a trimmed body text sample
  })
}

test('research signed-in product UX', { url: 'https://target-app.example' }, async (agent) => {
  await agent.check('the current browser context is signed in and on a product surface')

  const homeSurface = await captureVisibleSurface(agent.page)
  console.log(JSON.stringify(homeSurface, null, 2))

  await agent.nav('https://target-app.example/path/to/recent-work')
  await agent.page.waitForLoadState('domcontentloaded')
  await agent.check('the current page shows the expected working view')

  const workingSurface = await captureVisibleSurface(agent.page)
  console.log(JSON.stringify(workingSurface, null, 2))
})
```

## Local run example

```bash
export MAGNITUDE_CDP_URL='http://127.0.0.1:9222'
export MAGNITUDE_TEST_URL='https://elicit.com'
export CLINIVISA_OLLAMA_API_KEY='DUMMY'
/Users/qin.ye/.nvm/versions/node/v24.15.0/bin/magnitude "tests/magnitude/elicit-safety-research.mag.ts"
```

## Current verified example

See [tests/magnitude/elicit-safety-research.mag.ts](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/magnitude/elicit-safety-research.mag.ts) for the current deterministic signed-in research flow.