# Helix AutoResearch Integration Skill

**Deli_AutoResearch for Pharma CDO Workflows**

Adapt the AutoResearch framework (Deli_AutoResearch) for long-running agent orchestration in Helix OS, addressing three failure modes endemic to pharma evidence workflows: cognitive loop (agents recycling similar evidence directions), stalling (tasks waiting for external data without progress signals), and runtime fragility (context breaking silently when data updates arrive).

This skill prescribes conventions for multi-agent coordination, state persistence, stall recovery, and human governance checkpoints — without executable code, only protocols.

---

## 01 Motivation: Pharma Failure Modes

### Cognitive Loop
Evidence agents (Quality, Scientific) iterate on cohort definitions or statistical hypotheses with diminishing ROI, unable to pivot structural assumptions (e.g., inclusion criteria, baseline definitions) on their own.

### Stalling
A cohort builder finishes a semantic extraction wave, summarizes findings, and waits for the Quality agent to approve. Externally the task looks alive (log updates, callback pings), but work has stopped — no new signals being discovered. Common when external dependencies (EHR data availability, regulatory signal feeds) delay silently.

### Runtime Fragility
Context compaction or session timeout breaks the agent loop. A long-running research notebook task hits a context boundary and reinitializes, losing orchestrator state. No built-in liveness check; failures go unnoticed until manual escalation.

---

## 02 Core Adaptations for Pharma Governance

### Zero Interaction → Governed Autonomy
**AutoResearch rule**: Run fully autonomous; never prompt.  
**Helix adaptation**: Autonomy within governance checkpoints. Agent runs in fresh session without user prompts, BUT:
- Every "findings" update is written to audit-log with provenance (agent ID, timestamp, evidence chain).
- At 2-stall threshold, escalate to human governance agent (not automatic pivot).
- Stall-3 and stall-4 have explicit human decision gates before continuing.

### Ready Means Execute (with audit)
**AutoResearch rule**: Prep exists to be executed; no "should I submit?" prompts.  
**Helix adaptation**: Same — but every execute action logs to findings.jsonl with:
- What decision was made (e.g., "pivot cohort inclusion criteria from ICD-10 to phenotype library")
- Who/what triggered it (e.g., "stall-2: Scientific agent, 0 new biomarker signals in 2 iterations")
- Evidence basis (citations, prior findings)

### Callback = Report-Alive + Audit Sync
**AutoResearch rule**: After context compaction, first action is liveness check.  
**Helix adaptation**: Same, PLUS sync findings.jsonl to audit backend and check for human escalation notes. If escalation exists, pause and route to governance queue.

### State Files = Audit Trail
**AutoResearch rule**: All progress in state/ files, never conversation memory.  
**Helix adaptation**: State files are the system of record for audit. Structure:
```
{task}/state/
├── task_spec.md          # goal, success criteria, governance boundary
├── progress.json         # {iteration, status, stale_count, human_checkpoint}
├── findings.jsonl        # findings + provenance + audit-log (append-only)
├── directions_tried.json # directions with evidence why each stalled
├── escalations.jsonl     # human decisions, approvals, pivots
└── iteration_log.jsonl   # per-iteration summary with decision rationale
```

### Guardian/Worker Separation + Governance
**AutoResearch rule**: Heartbeat patrol limited to liveness-check, restart, nudge.  
**Helix adaptation**: Same structure, but add governance layer:
- **L0**: Shell guard (no session) → detects stale task after 2h, writes escalation note.
- **L1**: Scheduled job (hourly) → checks for escalation notes, routes to Policy agent if threshold hit.
- **L2**: Business loops (each in fresh session) → report-alive + check escalation queue before continuing.

---

## 03 Helix Agent Architecture: Mapping to AutoResearch

| AutoResearch | Helix Equivalent | Role |
|---|---|---|
| Orchestrator (durable) | Alliance Agent or Policy Agent | Monitors state → detects stalls → injects directions (respecting governance) |
| Work Agent (fresh sessions) | Domain agents (Scientific, Quality, KPI, etc.) | Executes research iteration; reports findings |
| Heartbeat Watchdog (L0/L1/L2) | Observability + Policy Agent | Liveness monitoring + governance escalation routing |
| Guardian Sub-agents | (implicit in Policy orchestration) | Restart, nudge with governance context |

**Phase 15 Example: Cohort Library Intake**
- **Orchestrator**: Alliance Agent (orchestrates Semantic Grounding + Cohort Extraction)
- **Workers**: Scientific Agent (biomarker phenotyping), Quality Agent (cohort validation), Protocol Agent (definition review)
- **Watchdog**: Observability service + Policy Agent escalation queue
- **State**: `.planning/phases/15-cohort-intake/{task}/state/` with audit trail

---

## 04 State File System (Helix Edition)

```
.planning/phases/{PHASE}/cohort-intake-{TASK_ID}/state/
├── task_spec.md
│   # Goal: Extract and validate {CohortName} from {ProtocolRef}
│   # Success: findings.json with 10+ biomarkers, QA approval, exec summary
│   # Governance: All findings require Evidence Agent provenance tag
│   # External deps: EHR signal feed (query endpoint: /api/signals), OMOP CDM sync
│   # Stall threshold: No new biomarkers after 2 iterations = escalate
│   
├── progress.json
│   # {
│   #   "iteration": 3,
│   #   "status": "extracting_phenotypes",
│   #   "stale_count": 1,
│   #   "started_at": "2026-06-18T14:00:00Z",
│   #   "last_progress_update": "2026-06-18T14:35:00Z",
│   #   "worker_agent": "scientific-agent-v2",
│   #   "human_checkpoint": null
│   # }
│   
├── findings.jsonl
│   # Line 1: {"biomarker":"HBA1C","source":"EHR","confidence":0.92,"iteration":1,"agent":"scientific-agent","timestamp":"2026-06-18T14:15:00Z","audit_tag":"evidence-chain-001"}
│   # Line 2: {"biomarker":"eGFR","source":"OMOP_phenotype","confidence":0.88,"iteration":1,"agent":"scientific-agent","timestamp":"2026-06-18T14:16:00Z","audit_tag":"evidence-chain-002"}
│   # ... (append-only)
│   
├── directions_tried.json
│   # {
│   #   "direction-1": {
│   #     "desc": "Query EHR for T2DM patients",
│   #     "iterations": [1, 2],
│   #     "final_stale_reason": "Only 3 biomarkers extracted; stale_count=1",
│   #     "pivot_applied": "direction-2"
│   #   },
│   #   "direction-2": {
│   #     "desc": "Use OMOP phenotype library + supplementary EHR signals",
│   #     "iterations": [3],
│   #     "status": "active"
│   #   }
│   # }
│   
├── escalations.jsonl
│   # Line 1: {"type":"human_checkpoint","threshold":"stall-2","timestamp":"2026-06-18T14:40:00Z","message":"Scientific agent stalled after 2 iterations; awaiting governance approval to pivot cohort criteria","routed_to":"policy-agent","status":"pending"}
│   
└── iteration_log.jsonl
    # Line 1: {"iteration":1,"agent":"scientific-agent","decisions":["Query EHR for ICD-10 T2DM"],"findings_count":3,"duration_sec":45,"stale_reason":null}
    # Line 2: {"iteration":2,"agent":"scientific-agent","decisions":["Supplement with OMOP phenotype library"],"findings_count":2,"duration_sec":38,"stale_reason":"no_new_biomarkers"}
    # Line 3: {"iteration":3,"agent":"scientific-agent","decisions":["Add cross-domain phenotype search"],"findings_count":5,"duration_sec":52,"stale_reason":null}
```

---

## 05 Stall Detection & Governance Pivoting

| Stall Count | Condition | Action | Governance |
|---|---|---|---|
| 0 | Normal progress | Continue iteration | None |
| 1 | Zero new findings OR metric drop after iteration | Increment stale_count; log to iteration_log | None (autonomous pivot okay) |
| 2 | stale_count ≥ 2 | Pivot structural constraint (not tactic); write to escalations.jsonl | **ESCALATE**: Route to Policy Agent for approval before continuing |
| 3 | Two consecutive autonomous pivots failed | Pause iteration; require explicit human decision | **GATE**: Human signs off via escalations.jsonl before direction-3 starts |
| 4+ | Three+ consecutive escalations without progress | Flag for cross-functional review (Scientific + Quality + Product) | **STOP**: Requires milestone-level decision |

### Autonomous Pivot (Stall 1 → Stall 2)
Examples of **structural** constraints (not tactical):
- Pivot from "ICD-10 codes only" to "OMOP phenotype library + ICD-10"
- Pivot from "EHR data" to "EHR + RWE claim signals"
- Pivot from "inclusion criteria: HbA1c > 7.5" to "inclusion criteria: any T2DM diagnosis + biomarker confirmation"

**Tactical** changes (agent can make unilaterally):
- Adjust confidence threshold (0.85 → 0.80)
- Query different time window (past 6 months → past 12 months)
- Reorder biomarker priority

---

## 06 Heartbeat Watchdog (3-Layer + Governance)

### L0: Resident Shell Guard (No Session)
```bash
# Runs outside any agent session; depends on nothing
# Checks: Does {task}/state/progress.json exist and have heartbeat < 2h old?
# Action: If stale > 2h, write escalation line to {task}/state/escalations.jsonl
# Cadence: Every 30 minutes (cron or systemd timer)

if [ $(date +%s) - $(stat -c %Y progress.json) -gt 7200 ]; then
  echo "{\"type\":\"stale_heartbeat\",\"threshold\":\"2h\",\"task\":\"$TASK_ID\",\"timestamp\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\",\"action\":\"escalation_wrote\"}" >> escalations.jsonl
fi
```

### L1: Durable Scheduled Job (Hourly)
```
Every hour:
  1. Read all {task}/state/progress.json across active phases
  2. For each task:
     - Check last_progress_update; if > 2h ago, read escalations.jsonl
     - If stale_count ≥ 2 in progress.json, check escalations for human decision
     - If human approved pivot, inject new direction into task_spec
     - If no approval but stale_count ≥ 3, write escalation to routing queue
  3. Restart any task that hit timeout but has escalation approval
  4. Log all actions to heartbeat.jsonl
```

### L2: Business Loop (In Fresh Session)
First action of every callback:
```
1. Update own progress.json last_progress_update = now
2. Check liveness: if last session died, log and restart
3. Check escalations.jsonl for new human decisions
4. If human approved pivot, update task_spec and directions_tried.json
5. If stall_count ≥ 3 and no approval, write to escalations: BLOCKED
6. If all clear, resume iteration
```

---

## 07 Subagent Scheduling Patterns (Pharma)

| Pattern | Use Case | Governance |
|---|---|---|
| **A: Goal-driven research iteration** | Biomarker extraction, cohort validation | Write findings to findings.jsonl; include provenance + audit_tag |
| **B: Parallel exploration** | Complex sub-problems (EHR phenotype vs RWE phenotype vs claims) | Fire agents in parallel; merge findings with conflict resolution |
| **C: Evidence audit** | Spot-check findings for hallucination / citation validity | Independent agent; requires sign-off before escalation |
| **D: Governance check** | Stall-2 escalation decision | Policy Agent reviews task_spec + findings + directions_tried; approves or stops |

### Subagent Prompt Template (Pharma)
```
Background: {task_spec.md content}
Prior findings: {findings.jsonl tail:20}
Directions tried: {directions_tried.json}
Your role: Scientific Agent, biomarker discovery phase

Verifiable deliverable: Find 3+ new biomarkers NOT in findings.jsonl; for each:
- Name (string)
- Evidence source (EHR/OMOP/Claims/PubMed)
- Confidence (0-1 scale)
- Audit trail (citation or query result ID)

Working directory: {task}/
File cap: state/findings.jsonl append (no overwrite)
Completion: Write new findings to findings.jsonl; update iteration_log.jsonl with count

Governance note: Every finding must include provenance tag matching an approved evidence source.
```

---

## 08 Engineering Constraints (Pharma Edition)

1. **At most 5 biomarker findings per iteration; no single iteration > 60 min**
   - Incentivizes quality over quantity
   - Prevents runaway extraction loops

2. **State injected via files; audit_tag on every finding**
   - findings.jsonl is the audit trail
   - No fabricated claims without evidence chain

3. **Validation every 10 findings; Quality Agent signs off**
   - After every 10 biomarkers added to findings.jsonl, route to Quality Agent
   - Quality Agent checks: is inclusion criterion still clinically sound?

4. **Stall detection every iteration; escalation written immediately**
   - No silent stalls
   - Escalations.jsonl updated before callback returns

5. **Human approval before stall-3 pivot**
   - Stall-1 and stall-2 can be autonomous
   - Stall-3+ requires explicit human sign-off in escalations.jsonl

6. **Round cap: 8 iterations max per fresh session or 90 min, whichever first**
   - Forces fresh session (new context, new perspective)
   - Prevents context compaction from breaking orchestrator

---

## 09 Integration Checklist (Phase 15 Pilot)

### Pre-Launch
- [ ] Define task_spec.md for Phase 15 Cohort Intake task
- [ ] Create state/ directory structure with empty progress.json, findings.jsonl, directions_tried.json
- [ ] Configure L0 shell guard (2h heartbeat check)
- [ ] Register L1 scheduled job (hourly state check)
- [ ] Brief Policy Agent on stall-2+ escalation protocol

### Launch
- [ ] Start Scientific Agent on direction-1; write iteration_log.jsonl after each iteration
- [ ] Monitor findings.jsonl growth; validate stale_count logic after iteration 1
- [ ] Trigger manual stall-2 scenario (zero findings in iteration 2) → verify escalations.jsonl written
- [ ] Verify Policy Agent receives escalation; approves direction-2
- [ ] Resume Scientific Agent on direction-2; capture full audit trail

### Post-Launch (1-week pilot)
- [ ] Audit findings.jsonl for hallucinations (QA Agent spot-check)
- [ ] Check escalations.jsonl for human decisions + timing
- [ ] Measure: stall-count distribution, human approval SLA, biomarker quality score
- [ ] Document any divergences from AutoResearch (e.g., governance gates added time but improved trust)

---

## 10 Helix Extensions Beyond AutoResearch

### Evidence Lineage
Every finding includes:
- **source_id**: EHR query ID, OMOP CDM version, or PubMed PMID
- **extraction_method**: Regex, NLP model, manual rule, etc.
- **confidence**: 0-1 (not just binary)
- **audit_tag**: Links to evidence chain in findings.jsonl

### Human Checkpoints (Stall 2+)
- Escalations.jsonl is append-only; never overwrite
- Policy Agent decision includes rationale + timestamp
- Decision is logged with decision_id for traceability

### External Dependency Handling
If task_spec.md lists external dependencies (e.g., EHR signal feed unavailable):
- Agent writes to findings.jsonl: `{"type":"blocker","message":"EHR signal feed offline; cannot proceed","timestamp":...}`
- L1 job detects blocker; escalates to ops queue (not governance queue)
- Resume only after dependency resolved

### Quality Gates (Every 10 Findings)
Route to Quality Agent; QA checks:
- Inclusion criteria still clinically sound?
- Biomarkers align with protocol endpoint?
- Any hallucinated citations?

Only after Quality Agent approval, continue to next 10.

---

## 11 Launch Command (Phase 15)

```bash
# 1. Initialize task state
mkdir -p .planning/phases/15-cohort-intake/type-2-diabetes-uk/state
cat > .planning/phases/15-cohort-intake/type-2-diabetes-uk/state/task_spec.md << 'EOF'
# Task: Extract and validate Type 2 Diabetes UK cohort

Goal: Discover 15+ validated biomarkers for T2D-UK cohort definition
Success: findings.json with biomarker list, QA approval, exec summary
Governance: All findings require Evidence Agent provenance tag

External dependencies:
- EHR signal feed (query: /api/signals/omop?cohort=t2d_uk)
- OMOP CDM v5.4 (Turso backend)

Stall threshold: No new biomarkers after 1 iteration = escalate to governance
EOF

# 2. Initialize state files
echo '{"iteration": 0, "status": "init", "stale_count": 0, "started_at": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'", "last_progress_update": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'", "worker_agent": null, "human_checkpoint": null}' > .planning/phases/15-cohort-intake/type-2-diabetes-uk/state/progress.json
touch .planning/phases/15-cohort-intake/type-2-diabetes-uk/state/findings.jsonl
echo '{}' > .planning/phases/15-cohort-intake/type-2-diabetes-uk/state/directions_tried.json
echo '[]' > .planning/phases/15-cohort-intake/type-2-diabetes-uk/state/iteration_log.jsonl
echo '[]' > .planning/phases/15-cohort-intake/type-2-diabetes-uk/state/escalations.jsonl

# 3. Start Scientific Agent
gsd spawn \
  --agent scientific-agent \
  --input ".planning/phases/15-cohort-intake/type-2-diabetes-uk/state/" \
  --task-spec task_spec.md \
  --max-iterations 8 \
  --max-duration 90m
```

---

## 12 Glossary

| Term | Definition |
|---|---|
| **Stall** | Zero new findings OR metric regression in an iteration; triggers stale_count increment |
| **Stale count** | Counter incremented on each stall; at 2+, human escalation required |
| **Direction** | A set of structural constraints (e.g., "use OMOP phenotype library") tried by the agent |
| **Pivot** | Transition to a new direction after stall; requires governance approval at stall-2+ |
| **Escalation** | Write to escalations.jsonl when stall-count ≥ 2; routes to governance queue |
| **Audit tag** | Unique ID linking a finding to evidence chain entry in findings.jsonl |
| **Heartbeat** | Last timestamp of progress.json update; stale if > 2h old |
| **Round cap** | Max 8 iterations or 90 min per fresh session; forces context reset |
| **Governance checkpoint** | Human decision gate at stall-2 before pivot; logged in escalations.jsonl |

---

## References

- Deli_AutoResearch Framework: https://victorchen96.github.io/auto_research/framework.html
- Helix OS Architecture: [CLAUDE.md](../../../CLAUDE.md)
- Phase 15 Context: [.planning/STATE.md](../../../.planning/STATE.md)
- Evidence Center Pattern: [m4-evidence-center](../../../.planning/phases/M4-EVIDENCE-CENTER/)
