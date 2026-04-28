## gstack
Use the /browse skill from gstack for all web browsing.
Never use mcp__claude-in-chrome__* tools.

Available skills: /gstack, /office-hours, /plan-ceo-review, /plan-eng-review, /plan-design-review,
/design-consultation, /design-shotgun, /design-html, /review, /ship, /land-and-deploy,
/canary, /benchmark, /browse, /open-gstack-browser, /qa, /qa-only, /design-review,
/setup-browser-cookies, /setup-deploy, /retro, /investigate, /document-release, /codex,
/cso, /autoplan, /pair-agent, /careful, /freeze, /guard, /unfreeze, /gstack-upgrade, /learn,
/tdd, /diagnose, /improve-codebase-architecture, /zoom-out, /to-issues, /to-prd, /caveman, /grill-me.

## Skill routing

When the user's request matches an available skill, ALWAYS invoke it using the Skill
tool as your FIRST action. Do NOT answer directly, do NOT use other tools first.
The skill has specialized workflows that produce better results than ad-hoc answers.

Key routing rules:
- Product ideas, "is this worth building", brainstorming → invoke office-hours
- Bugs, errors, "why is this broken", 500 errors → invoke investigate
- Ship, deploy, push, create PR → invoke ship
- QA, test the site, find bugs → invoke qa
- Code review, check my diff → invoke review
- Update docs after shipping → invoke document-release
- Weekly retro → invoke retro
- Design system, brand → invoke design-consultation
- Visual audit, design polish → invoke design-review
- Architecture review → invoke plan-eng-review
- Save progress, checkpoint, resume → invoke checkpoint
- Test-driven development, TDD → invoke tdd
- Deep diagnostic, root cause, error analysis → invoke diagnose
- Codebase architecture, refactor plan, design patterns → invoke improve-codebase-architecture
- High-level overview, system analysis, zoom out → invoke zoom-out
- Create issues, export tasks → invoke to-issues
- Create PRD, product spec → invoke to-prd
- Simple robust implementation, caveman style → invoke caveman
- Pressure-test design, critique, grilling → invoke grill-me

## Pinchtab Protocol
- ALWAYS use `pinchtab` for all browser testing and visual verification.
- Ensure the dev server is running before invoking pinchtab.
- Usage: `npx -y pinchtab@0.10.0 <command>`
- Standard commands:
  - `nav <url>`: Navigate to a URL
  - `ss -o <path>`: Take a screenshot
  - `text`: Extract text from page
  - `click <selector/text/coord>`: Click an element
  - `wait <condition>`: Wait for state
  - `snap -i -c`: Capture interactive element positions

## Build & Test Commands
- Install dependencies: `npm install --legacy-peer-deps`
- Development server: `npm run dev`
- Production build: `npm run build`
- Run unit tests: `npm run test`
- Run E2E tests: `npx playwright test`
- Linting: `npm run lint`
- Sync database: `npm run db:sync`

## Environment Setup
- Copy `.env.example` to `.env.local`
- Ensure Node.js v20+ and npm v10+ are used.
