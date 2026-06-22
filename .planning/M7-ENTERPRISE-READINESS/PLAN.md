# Phase 1 Execution Plan: A1+A2+A3 Tracer Bullet

## Behaviors to Test (Prioritized)

### A2 (Health & Operability): Tracer Bullet
**Why first**: Health contracts are simple, foundational, enable other monitoring  
**Behavior**: Evidence Center API exposes `/health/live`, `/health/ready`, `/health/startup` endpoints that return correct JSON structure

**Test**: 
```
GET /health/live → 200 OK + { "status": "ok", "timestamp": "..." }
```

### A3 (Observability): Second Test
**Behavior**: Request correlation ID flows from HTTP header through logs/traces  
**Test**:
```
GET /health/live with X-Request-ID header → logs contain that ID
```

### A1 (Reliability Contracts): Third Test
**Behavior**: SLO metadata can be attached to API routes and CI enforces presence  
**Test**:
```
Routes without @SLO decorator fail CI linting
```

---

## TDD Cycle 1: Health Endpoint Tracer Bullet

**RED Phase**:
- [ ] Write test: `GET /health/live → returns health status`
- [ ] Confirm test fails

**GREEN Phase**:
- [ ] Minimal implementation: Create `/health/live` endpoint returning `{ status: "ok", timestamp: "..." }`
- [ ] Confirm test passes

**REFACTOR Phase**:
- [ ] Extract health response structure
- [ ] Consider: Should health be a shared module across all services?

---

## Test File Structure

```
tests/unit/enterprise-readiness/
  ├── health-contract.test.ts         # A2 tests
  ├── observability-correlation.test.ts # A3 tests
  └── slo-policy.test.ts               # A1 tests
```

---

## Acceptance Criteria (Phase 1 Complete)

- [ ] Health endpoints working on Evidence Center
- [ ] Request correlation ID working end-to-end
- [ ] SLO metadata enforced by CI linting
- [ ] All tests GREEN and passing
- [ ] No refactor debt carried forward
