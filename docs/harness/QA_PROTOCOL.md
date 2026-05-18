# Helix QA Protocol

This file defines the default QA and browser verification flow.

## Browser authority

Helix uses:

- `/browse` for direct browser inspection and deterministic interaction
- `/qa` for full verification of user-facing flows
- `/qa-only` for report-only QA without code changes

Do not introduce a second browser authority in top-level repo instructions.

## QA rules

1. No user-facing feature is done until a real user path has been checked when applicable.
2. Browser evidence should include screenshots, state assertions, or both.
3. Targeted tests run before broad suites.
4. `verify-before-complete` should be used on non-trivial work before closeout.
5. Mock or synthesized UI state must be labeled clearly and never presented as live runtime truth.

## Evaluation loop

1. run targeted code checks
2. run browser verification
3. run `/review` if the change is substantial
4. update the plan and findings

## Deployment QA

After deployment, route through the deployment protocol and then perform browser verification against the critical paths.

See [DEPLOYMENT_ENTRYPOINT.md](./DEPLOYMENT_ENTRYPOINT.md).
