# Milestone 3: Safety Signal Workspace MVP — On-Call Runbooks

**Version:** 1.0  
**Date:** 2026-05-08  
**Audience:** On-call engineers, SREs, ops team  
**Severity Levels:** P1 (critical), P2 (high), P3 (medium), P4 (low)

---

## Quick Links

- [Deployment Guide](./M3-DEPLOYMENT-GUIDE.md)
- [Feature Flags](./M3-FEATURE-FLAGS.ts)
- [Alert Configuration](#alert-configuration)
- [Common Issues](#common-issues)
- [Escalation Path](#escalation)

---

## Alert Configuration

### Alert 1: Safety Import Error Rate High

**Condition:**  
```
(error_count / total_imports) > 0.10 for 5 consecutive minutes
```

**Severity:** P2 (High)

**Impact:**  
- FAERS imports failing
- New signals not created
- Users see stale queue

**Resolution Steps:**

1. **Confirm the alert**
   ```bash
   # SSH into production
   ssh qin@100.102.193.58
   
   # Check import error logs (last 30 minutes)
   tail -f /var/log/helix-os/safety-imports.log | grep ERROR | tail -20
   ```

2. **Identify root cause**
   ```bash
   # Check import job queue
   npm run admin:safety:import-queue-status
   
   # Expected output:
   # ✅ pending: 5
   # ✅ processing: 1
   # ⚠️ failed: 25
   # ✅ completed: 150
   ```

3. **Common causes and fixes**

   **a) FAERS API unavailable**
   ```bash
   # Test FAERS connectivity
   curl https://fis.fda.gov/gm/api/v1/health
   # If not 200 OK, FAERS is down
   # → Alert FAERS team, wait for recovery
   # → ETA: check FDA status page
   ```

   **b) Database connection pool exhausted**
   ```bash
   # Check active connections
   psql -h $DB_HOST -U $DB_USER -c \
     "SELECT count(*) FROM pg_stat_activity WHERE state = 'active';"
   
   # If >75% of max_connections, increment pool size
   npm run admin:db:set-pool-size -- --max=150
   ```

   **c) Import rate limiter triggered**
   ```bash
   # Check rate limit status
   npm run admin:safety:rate-limit-status
   
   # Reset if needed
   npm run admin:safety:reset-rate-limit
   ```

4. **Manual retry (if safe)**
   ```bash
   # Retry failed imports
   npm run admin:safety:retry-failed-imports -- --count=10 --delay=1000
   
   # Monitor progress
   watch 'npm run admin:safety:import-queue-status'
   ```

5. **If unresolvable, disable canary**
   ```bash
   # Reduce rollout percentage to reduce import volume
   npm run feature-flag:set-rollout -- --flag=safety_workspace --percentage=5
   
   # Escalate: Ping #helix-oncall and Slack @engineering-lead
   ```

---

### Alert 2: Literature Fetch Latency High

**Condition:**  
```
p95(literature_fetch_duration_ms) > 3000 for 10 consecutive minutes
```

**Severity:** P3 (Medium)

**Impact:**  
- Signal detail page loads slowly
- Users see "Loading evidence..." spinner for >3s

**Resolution Steps:**

1. **Confirm the alert**
   ```bash
   # Check recent literature fetch times
   npm run perf:query:prod -- \
     --metric=literature_fetch_duration_ms \
     --percentile=95 \
     --window=10m
   
   # Expected: <3000ms
   ```

2. **Identify bottleneck**
   ```bash
   # PubMed API latency
   npm run diagnostics:pubmed-latency
   # Expected: <500ms
   
   # PMC API latency
   npm run diagnostics:pmc-latency
   # Expected: <500ms
   
   # Database query time
   npm run diagnostics:db-query-time -- --query=evidence_join
   # Expected: <100ms
   ```

3. **Common causes and fixes**

   **a) PubMed API slow response**
   ```bash
   # Check if PubMed is under maintenance
   curl https://www.ncbi.nlm.nih.gov/books/NBK25500/
   
   # → If maintenance window, document ETA
   # → Increase timeout to 5s temporarily
   export PUBMED_TIMEOUT_MS=5000
   ```

   **b) Database index missing**
   ```bash
   # Verify indexes exist
   psql -h $DB_HOST -U $DB_USER -c \
     "SELECT indexname FROM pg_indexes WHERE tablename = 'evidence';"
   
   # Should see indexes on (signal_id, source_type, created_at)
   ```

   **c) Connection pool starvation**
   ```bash
   # Check available connections
   psql -h $DB_HOST -U $DB_USER -c \
     "SELECT available_connections FROM pg_stat_statements WHERE query LIKE '%evidence%';"
   
   # Scale app instances if needed
   docker-compose -f docker-compose.blackwell.yml up -d --scale app=3
   ```

4. **Monitor for improvement**
   ```bash
   # Watch latency in real-time
   npm run perf:monitor:prod -- --metric=literature_fetch_duration_ms --interval=5s
   
   # Target: p95 back to <2000ms within 10 minutes
   ```

---

### Alert 3: AI Draft Generation Timeouts

**Condition:**  
```
(timeout_count / draft_requests) > 0.05 for 10 consecutive minutes
```

**Severity:** P2 (High)

**Impact:**  
- AI summary drafts failing
- Users see "Error generating summary" on detail panel

**Resolution Steps:**

1. **Check AI service health**
   ```bash
   # If using CloudFlare Workers AI
   curl https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/ai/status
   
   # If using OpenAI API
   curl https://status.openai.com/api/v2/status.json
   
   # Check your API key validity
   npm run diagnostics:ai-api-key
   ```

2. **Monitor AI request queue**
   ```bash
   # Check queue depth
   npm run admin:safety:ai-queue-status
   
   # Expected output:
   # ✅ pending: 2
   # ✅ processing: 3
   # ✅ completed: 145
   # ⚠️ timeout_count: 5
   ```

3. **If API is operational**
   ```bash
   # Increase timeout threshold
   export AI_DRAFT_TIMEOUT_MS=8000  # from default 5000
   
   # Reduce concurrent requests
   npm run admin:safety:set-ai-concurrency -- --max=2  # from 5
   
   # Monitor for recovery
   watch 'npm run admin:safety:ai-queue-status'
   ```

4. **If timeouts persist**
   ```bash
   # Disable AI drafts temporarily
   npm run feature-flag:disable -- --flag=safety_ai_drafts
   
   # Alert: Ping @engineering-lead, document ETA for fix
   ```

---

### Alert 4: Database Connection Pool Exhausted

**Condition:**  
```
active_connections / max_connections > 0.90 for 2 consecutive minutes
```

**Severity:** P1 (Critical)

**Impact:**  
- New requests rejected (503 Service Unavailable)
- Users cannot access Safety workspace

**Resolution Steps:**

1. **Emergency assessment**
   ```bash
   # Check current connection state
   psql -h $DB_HOST -U $DB_USER -c \
     "SELECT count(*) as active, 
             (SELECT setting::int FROM pg_settings WHERE name='max_connections') as max
      FROM pg_stat_activity WHERE state = 'active';"
   
   # If active ≈ max, move to step 2
   ```

2. **Kill long-running queries**
   ```bash
   # Identify slow queries
   psql -h $DB_HOST -U $DB_USER -c \
     "SELECT pid, usename, query, query_start, state_change 
      FROM pg_stat_activity 
      WHERE query_start < now() - interval '5 minutes' 
        AND state = 'active';"
   
   # Kill specific queries (CAREFULLY!)
   psql -h $DB_HOST -U $DB_USER -c \
     "SELECT pg_terminate_backend(pid) 
      FROM pg_stat_activity 
      WHERE query_start < now() - interval '10 minutes' 
        AND state = 'active';"
   ```

3. **Scale application instances**
   ```bash
   # Reduce load by removing instances temporarily
   # (to free up connection slots)
   docker-compose -f docker-compose.blackwell.yml up -d --scale app=1
   
   # Then increase database max_connections
   psql -h $DB_HOST -U $DB_USER -c \
     "ALTER SYSTEM SET max_connections = 300;"
   psql -h $DB_HOST -U $DB_USER -c "SELECT pg_reload_conf();"
   
   # Scale back up
   docker-compose -f docker-compose.blackwell.yml up -d --scale app=3
   ```

4. **If still failing, rollback**
   ```bash
   # Disable Safety workspace to reduce query load
   npm run feature-flag:disable -- --flag=safety_workspace
   
   # OR full rollback (see Deployment Guide)
   npm run db:rollback:prod
   ```

---

### Alert 5: Audit Log Ingestion Lag

**Condition:**  
```
(current_time - max(audit_log.created_at)) > 60 seconds
```

**Severity:** P4 (Low)

**Impact:**  
- Audit logs appear delayed in admin dashboard
- No impact on main Safety functionality

**Resolution Steps:**

1. **Check audit log queue**
   ```bash
   # Query audit log table directly
   psql -h $DB_HOST -U $DB_USER -c \
     "SELECT count(*) FROM audit_log WHERE created_at > now() - interval '1 minute';"
   
   # Expected: >10 logs/minute
   ```

2. **If lag detected**
   ```bash
   # Restart audit logging service
   npm run admin:safety:restart-audit-service
   
   # Verify recovery
   sleep 10
   npm run admin:safety:audit-queue-status
   ```

3. **If persists, scale logging worker**
   ```bash
   # Increase worker instances
   npm run admin:safety:scale-audit-workers -- --replicas=3  # from 1
   
   # Monitor ingestion rate
   watch 'npm run admin:safety:audit-queue-status'
   ```

---

## Common Issues

### Issue 1: "Safety workspace not found" (404 for some users)

**Symptoms:**
- Some users see 404 when navigating to /app/safety
- Other users see workspace fine
- No error in logs

**Root Cause:**  
Feature flag rollout in progress, user percentage not met yet

**Fix:**
```bash
# Check rollout percentage
npm run feature-flag:get-status -- --flag=safety_workspace

# If you need to immediately show all users:
npm run feature-flag:set-rollout -- --flag=safety_workspace --percentage=100

# OR, add specific user to canary list
npm run feature-flag:add-canary-user -- --user_id=abc123
```

---

### Issue 2: "Import failed: database constraint violation"

**Symptoms:**
- FAERS imports failing with integrity error
- Error log: `duplicate key value violates unique constraint "idx_signal_product_event"`

**Root Cause:**  
Duplicate signal creation during canary rollout (race condition)

**Fix:**
```bash
# 1. Check for duplicate signals
psql -h $DB_HOST -U $DB_USER -c \
  "SELECT product_id, event_id, count(*) as cnt 
   FROM signals 
   GROUP BY product_id, event_id 
   HAVING count(*) > 1;"

# 2. Delete duplicates (keep oldest)
psql -h $DB_HOST -U $DB_USER << 'EOF'
WITH ranked_dupes AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY product_id, event_id ORDER BY created_at) as rn
  FROM signals
  WHERE (product_id, event_id) IN (
    SELECT product_id, event_id FROM signals GROUP BY 1, 2 HAVING count(*) > 1
  )
)
DELETE FROM signals WHERE id IN (SELECT id FROM ranked_dupes WHERE rn > 1);
EOF

# 3. Retry import
npm run admin:safety:retry-failed-imports -- --count=5
```

---

### Issue 3: "Evidence not appearing on detail panel"

**Symptoms:**
- Signal detail loads
- No literature/evidence showing
- User sees empty "Evidence" tab

**Root Cause:**  
Literature fetch job failed or not yet queued

**Fix:**
```bash
# 1. Check if signal has evidence linked
psql -h $DB_HOST -U $DB_USER -c \
  "SELECT count(*) FROM evidence WHERE signal_id = $1;" -- Replace $1 with signal_id

# 2. Manually trigger literature fetch
npm run admin:safety:fetch-literature-for-signal -- --signal_id=abc123

# 3. Monitor job
npm run admin:safety:job-status -- --signal_id=abc123

# 4. If still failing, check API keys
npm run diagnostics:pubmed-api-key
npm run diagnostics:pmc-api-key
```

---

### Issue 4: "AI draft generation failed: rate limit exceeded"

**Symptoms:**
- Users see "Error generating summary"
- Error includes "429 Too Many Requests"

**Root Cause:**  
OpenAI/Cloudflare rate limit hit during traffic spike

**Fix:**
```bash
# 1. Check current rate limit status
npm run admin:safety:ai-rate-limit-status

# 2. Reduce request rate
npm run admin:safety:set-ai-concurrency -- --max=2  # from 5

# 3. Wait 1 minute for rate limit to reset

# 4. Increase again gradually
sleep 60
npm run admin:safety:set-ai-concurrency -- --max=3

# 5. Monitor for errors
tail -f /var/log/helix-os/safety-ai.log | grep -i "429\|rate_limit"
```

---

### Issue 5: "Slow database queries on evidence join"

**Symptoms:**
- Signal detail page slow to load
- Logs show queries >1s
- `/api/safety/signals/:id` response time >500ms

**Root Cause:**  
Missing index or insufficient statistics

**Fix:**
```bash
# 1. Verify indexes exist
psql -h $DB_HOST -U $DB_USER -c \
  "SELECT indexname, indexdef FROM pg_indexes 
   WHERE tablename IN ('signals', 'evidence', 'literature')
   ORDER BY tablename, indexname;"

# Should see indexes like:
# - idx_evidence_signal_id
# - idx_literature_signal_id  
# - idx_signals_product_event
# - idx_signals_created_at

# 2. If missing, create index
psql -h $DB_HOST -U $DB_USER -c \
  "CREATE INDEX CONCURRENTLY idx_evidence_signal_created 
   ON evidence (signal_id, created_at DESC);"

# 3. Update table statistics
psql -h $DB_HOST -U $DB_USER -c \
  "ANALYZE signals; ANALYZE evidence; ANALYZE literature;"

# 4. Re-test query performance
npm run perf:test:prod -- --query="select_signal_with_evidence"
# Expected: <100ms
```

---

## Escalation

### Alert Severity Escalation

| Severity | Response Time | Action |
|----------|---------------|--------|
| P1 (Critical) | <5 min | Wake on-call eng, page ops lead |
| P2 (High) | <15 min | Notify #helix-oncall, involve eng |
| P3 (Medium) | <1 hour | Log in incident tracker, monitor |
| P4 (Low) | <24 hours | Add to sprint backlog |

### Escalation Path

```
Alert triggered
    ↓
[Check runbook for issue type]
    ↓
[Execute resolution steps 1-3]
    ↓
Issue resolved? → YES → Log in incident tracker, move on
    ↓ NO
    ↓
[Execute resolution steps 4-5 (more aggressive)]
    ↓
Resolved? → YES → Document fix, create ticket for permanent fix
    ↓ NO
    ↓
Escalate to engineering lead
    - Slack @engineering-lead
    - Post in #helix-oncall
    - Page on-call eng if P1
    - Prepare rollback (see Deployment Guide, "Rollback Procedures")
```

### Contact Info

**Engineering Lead:**
- Slack: @engineering-lead
- Email: $(grep ENGINEERING_LEAD_EMAIL .env.prod)
- PagerDuty: See on-call schedule

**Ops Manager:**
- Slack: @ops-manager
- Email: $(grep OPS_MANAGER_EMAIL .env.prod)

**Safety Product Lead:**
- Slack: @safety-product-lead
- Available for Safety-specific context

---

## Testing Runbooks

### Test 1: Simulate Import Failure

**Procedure:**
```bash
# Disable FAERS API temporarily
export FAERS_API_ENABLED=false

# Trigger import
npm run admin:safety:trigger-import

# Expected: import fails, error logged
npm run admin:safety:import-queue-status
# Should show 1 failed import

# Fix: re-enable API
export FAERS_API_ENABLED=true
npm run admin:safety:retry-failed-imports -- --count=1

# Verify: import succeeds
npm run admin:safety:import-queue-status
# Should show 1 completed
```

### Test 2: Simulate Literature Fetch Timeout

**Procedure:**
```bash
# Set very short timeout
export PUBMED_TIMEOUT_MS=100

# Manually fetch literature
npm run admin:safety:fetch-literature-for-signal -- --signal_id=abc123

# Expected: timeout error
sleep 2

# Restore timeout
export PUBMED_TIMEOUT_MS=3000
npm run admin:safety:fetch-literature-for-signal -- --signal_id=abc123

# Verify: succeeds
npm run admin:safety:literature-status -- --signal_id=abc123
```

### Test 3: Feature Flag Canary Rollout

**Procedure:**
```bash
# 1. Start with 0%
npm run feature-flag:set-rollout -- --flag=safety_workspace --percentage=0

# 2. Verify user sees nothing
curl https://helix-os.clinivisa.com/app/safety -b "user_id=test_user_123"
# Expected: 404 Not Found

# 3. Add user to canary
npm run feature-flag:add-canary-user -- --user_id=test_user_123

# 4. Verify user now sees workspace
curl https://helix-os.clinivisa.com/app/safety -b "user_id=test_user_123"
# Expected: 200 OK, renders workspace

# 5. Rollout to percentage
npm run feature-flag:set-rollout -- --flag=safety_workspace --percentage=50

# 6. Verify ~50% of users see it
for i in {1..100}; do
  result=$(curl -s -o /dev/null -w "%{http_code}" \
    https://helix-os.clinivisa.com/app/safety -b "user_id=test_user_$i")
  echo "User $i: $result"
done | grep 200 | wc -l
# Expected: ~50
```

---

## Emergency Contacts

**PagerDuty:** [On-call schedule](https://helix.pagerduty.com/schedules)  
**Slack:** #helix-oncall  
**War Room:** [Zoom link in incident]  
**Deployment Rollback:** See M3-DEPLOYMENT-GUIDE.md

---

## Post-Incident Checklist

After any P1/P2 incident:

- [ ] RCA doc created (link in Slack thread)
- [ ] Issue ticket created for permanent fix
- [ ] Runbook updated if needed
- [ ] Team debrief scheduled (within 24 hours)
- [ ] Incident closed in PagerDuty

---

**Document Version:** 1.0  
**Last Updated:** 2026-05-08  
**Next Review:** 2026-05-15 (after go-live period)
