# Helix Skill Catalog

This file defines the default skill tiers for Helix OS engineering work.

## Tier 1: default routed skills

Use these as the main engineering operating set:

- `/browse`
- `/qa`
- `/qa-only`
- `/review`
- `/ship`
- `/land-and-deploy`
- `/setup-deploy`
- `/canary`
- `/plan-eng-review`
- `/plan-ceo-review`
- `/tdd`
- `/investigate`
- `/to-prd`
- `/to-issues`
- `/verify-before-complete`
- `/health`
- `/document-release`
- `/security-review`
- `/write-docs`
- `/neat-freak`
- `/context-save`
- `/context-restore`

## Tier 2: keep available, but not in default routing

- `/architecture-diagram`
- `/improve-codebase-architecture`
- `/zoom-out`
- `/office-hours`
- `/grill-me`
- `/triage`
- `/triage-matt`
- `/rulecheck`
- `/validate-ui`
- `/release`
- `/test-release`
- `/docker-extend`
- `/archon`
- `/archon-dev`
- `/write-a-skill`
- `/accessibility`
- `/api-design`
- `/observability`
- `/dependency-upgrade`
- `/github-workflows`
- `/code-optimizer`
- `/core-web-vitals`

## Phase out from default Helix harness usage

These should not appear in the main repo routing map:

- `pinchtab` as a top-level protocol
- `/agent-browser`
- `/playwright-cli`
- `/magnitude-browser`
- `/caveman`
- `/hv-analysis`
- `/khazix-writer`
- `/remotion-best-practices`
- `/grill-with-docs`
- `/save-task-list`

These tools are either overlapping, off-mission for standard Helix engineering, or too specialized for the default loop.

## Notes

- `browse` is the browser authority.
- `qa` is the default evaluator for user-visible flows.
- `review` is the default diff and code-quality gate.
- `verify-before-complete` is the final pre-close discipline for non-trivial work.
