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

## Environment Setup
- Copy `.env.example` to `.env.local`
## Manual Remote Deployment
- Follow the high-fidelity steps in [DEPLOYMENT_PROTOCOL.md](file:///Users/nan/Documents/Projects/unified-cdo-os/docs/DEPLOYMENT_PROTOCOL.md)
- Ensure background builds are monitored via `docker_build.log`
- Use the "Trailing Dot" sync rule to avoid nested directories
- Perform "Grep Audit" after deployment to verify content changes
