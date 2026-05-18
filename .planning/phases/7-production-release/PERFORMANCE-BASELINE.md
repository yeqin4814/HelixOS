# Phase 7 Performance Baseline

**Date:** 2026-05-08
**Environment:** Local development server at `http://127.0.0.1:3000`

## Operator Health Probe

Command:

```bash
curl -s 'http://127.0.0.1:3000/api/health?slo=true'
```

Observed response:

```json
{
  "status": "healthy",
  "version": "1.0.7",
  "checks": {
    "database": { "status": "ok", "latencyMs": 3 },
    "llm": { "status": "unconfigured" },
    "pubmed": { "status": "ok", "latencyMs": 283 }
  },
  "slo": {
    "status": "healthy",
    "targetLatencyMs": 2000,
    "worstLatencyMs": 283,
    "failingChecks": []
  }
}
```

## Validation Bundle

- Health unit tests: `10/10` passing
- Notebook browser validation: `4/4` passing across:
  - `tests/e2e/research-screening.spec.ts`
  - `tests/research-notebook-verification.test.ts`

## Release Notes

- `/api/health?slo=true` is now the release-readiness probe for Milestone 2.
- Notebook production verification now targets the live `/notebook` route and current scientist auth gate.
- Remaining performance work such as bulk ingestion stress and long-window latency history is deferred.