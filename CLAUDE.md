## gstack
Use the /browse skill from gstack for all web browsing.
Never use mcp__claude-in-chrome__* tools.

Available skills: /gstack, /plan-ceo-review, /plan-eng-review, /review, /ship, /browse, /retro, /tdd, /diagnose, /improve-codebase-architecture, /zoom-out, /to-issues, /to-prd, /caveman, /grill-me, /neat-freak.

## Skill routing

When the user's request matches an available skill, ALWAYS invoke it using the Skill
tool as your FIRST action. Do NOT answer directly, do NOT use other tools first.
The skill has specialized workflows that produce better results than ad-hoc answers.

Key routing rules:
- Ship, deploy, push, create PR → invoke ship
- Code review, check my diff → invoke review
- Weekly retro → invoke retro
- Architecture review → invoke plan-eng-review
- Test-driven development, TDD → invoke tdd
- Deep diagnostic, root cause, error analysis → invoke diagnose
- Codebase architecture, refactor plan, design patterns → invoke improve-codebase-architecture
- High-level overview, system analysis, zoom out → invoke zoom-out
- Create issues, export tasks → invoke to-issues
- Create PRD, product spec → invoke to-prd
- Simple robust implementation, caveman style → invoke caveman
- Pressure-test design, critique, grilling → invoke grill-me
- Sync docs, tidy up → invoke neat-freak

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
- Deploy Blackwell: `ssh qin@100.102.193.58 "cd ~/helix-os-prod && docker compose -f docker-compose.blackwell.yml up -d --build"`

## Environment Setup
- Copy `.env.example` to `.env.local`
- Ensure Node.js v20+ and npm v10+ are used.

## GBrain Configuration (configured by /setup-gbrain)
- Engine: pglite
- Config file: ~/.gbrain/config.json (mode 0600)
- Setup date: 2026-05-05
- MCP registered: no
- Memory sync: artifacts-only
- Current repo policy: read-write

## GBrain Search Guidance (configured by /sync-gbrain)
<!-- gstack-gbrain-search-guidance:start -->

GBrain is set up and synced on this machine. The agent should prefer gbrain
over Grep when the question is semantic or when you don't know the exact
identifier yet. Two indexed corpora available via the `gbrain` CLI:
- This repo's code (registered as `gstack-code-<repo>` source).
- `~/.gstack/` curated memory (registered as `gstack-brain-<user>` source via
  the existing federation pipeline).

Prefer gbrain when:
- "Where is X handled?" / semantic intent, no exact string yet:
    `gbrain search "<terms>"` or `gbrain query "<question>"`
- "Where is symbol Y defined?" / symbol-based code questions:
    `gbrain code-def <symbol>` or `gbrain code-refs <symbol>`
- "What calls Y?" / "What does Y depend on?":
    `gbrain code-callers <symbol>` / `gbrain code-callees <symbol>`
- "What did we decide last time?" / past plans, retros, learnings:
    `gbrain search "<terms>" --source gstack-brain-<user>`

Grep is still right for known exact strings, regex, multiline patterns, and
file globs. The brain auto-syncs incrementally on every gstack skill start.
Run `/sync-gbrain` to force-refresh, `/sync-gbrain --full` for full reindex.

<!-- gstack-gbrain-search-guidance:end -->
