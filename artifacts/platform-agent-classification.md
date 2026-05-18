# Platform Agent Classification

This classifies the current top-level Helix platform agents into four primary categories:

- `DataOps` agents are the platform engineers. They keep data moving, searchable, healthy, standardized, and operable.
- `Governance` agents are the guardians. They enforce policy, access, trust, and control loops.
- `Analytics` agents are the analysts. They translate assets and evidence into decisions, forecasts, simulations, and business-facing outputs.
- `Orchestration` agents are the coordinators. They provide shared semantic substrate, workflow routing, execution decomposition, and cross-domain coordination.

Important rule: this is a `primary ownership` classification, not a claim that each agent only serves one concern. Several agents span multiple domains. The category below indicates the best default home for platform architecture, Fleet Overwatch grouping, and roadmap planning.

## Classification Table

| Platform Agent | Primary Category | Why |
|---|---|---|
| `quality-agent` | `DataOps` | Its stated purpose is to orchestrate data quality monitoring, validation, anomaly detection, and reporting. That makes it a pipeline-health and operational data reliability agent first. |
| `search-agent` | `DataOps` | Its purpose is asset discovery, semantic search, and cross-catalog federation. That is core data discovery and preparation infrastructure. |
| `policy-agent` | `Governance` | It manages policy lifecycle, compliance monitoring, and automated enforcement. This is directly governance. |
| `access-agent` | `Governance` | It handles identity and access management across data assets. This is a governance trust-boundary agent. |
| `kpi-agent` | `Governance` | Although it has analytics traits, its explicit purpose is tracking governance metrics, reporting, and alerting. It works best as the governance control-plane metrics agent. |
| `insights-agent` | `Analytics` | Its purpose is analytical concierge work and on-demand simulation. It is clearly a decision-support analyst. |
| `evidence-agent` | `Analytics` | It orchestrates RWE studies, causal inference, and regulatory reporting. It is an analytical and evidence synthesis engine. |
| `marketplace-agent` | `Analytics` | It acts as a strategic concierge for procurement and fit-for-purpose scoring. That is analysis and recommendation for business users. |
| `registry-agent` | `Analytics` | Its purpose is AI model registry search and benchmarking. That is evaluation and comparative analysis, even though it has governance adjacency. |
| `semantic-agent` | `Orchestration` | It is the unified cognitive substrate and regulatory memory. Its primary job is shared routing, semantic context, retrieval posture, and platform-wide coordination substrate. |
| `team-agent` | `Orchestration` | It coordinates cross-agent workflows for complex directives. This is orchestration control-plane behavior, not DataOps proper. |

## Category Views

### DataOps Agents

- `quality-agent`
- `search-agent`

These are the agents that behave most like data platform engineers. Together they cover discovery and operational data reliability. To fully cover the DataOps charter, the roadmap should add the missing runtime families listed below under `DataOps Roadmap Agents`.

### Governance Agents

- `policy-agent`
- `access-agent`
- `kpi-agent`

These are the agents that behave most like control-plane guardians. Together they define and enforce rules, constrain access, and measure the health of the governance regime itself.

### Analytics Agents

- `insights-agent`
- `evidence-agent`
- `marketplace-agent`
- `registry-agent`

These are the agents that behave most like analysts. Together they turn governed data and metadata into explanation, simulation, fit-for-purpose scoring, benchmarking, and decision support.

### Orchestration Agents

- `semantic-agent`
- `team-agent` (`Workflow Orchestrator` at the display layer is the better product name)

These are the agents that behave most like cross-domain coordinators. Together they provide semantic substrate, memory, routing, task decomposition, and execution orchestration across the rest of the fleet.

## DataOps Roadmap Agents

The current DataOps lane is still missing three important runtime agent types if Helix wants full DataOps coverage.

| Roadmap Agent | Role | Why It Belongs In DataOps | Likely Runtime Family |
|---|---|---|---|
| `Pipeline Agent` | pipeline automation and self-healing | Owns ingestion automation, ETL break detection, retry, patching, and dependency-aware reruns | likely new top-level DataOps agent or a Quality-adjacent orchestrator |
| `Infra Agent` | infrastructure optimization | Owns warehouse performance tuning, spend optimization, workload balancing, and operational efficiency | likely new top-level DataOps agent with KPI hooks |
| `Standard Agent` | data standardization | Owns schema normalization, ontology mapping, contract validation, and standards conformance | likely joint DataOps / Orchestration implementation built on Semantic tools |

These three roadmap agents close the DataOps gaps you called out:

- `Pipeline automation`
- `Infrastructure optimization`
- `Data standardization`

## Overlap Notes

Some agents span categories. These are the important edge cases:

- `quality-agent` overlaps with `Governance` because quality failures can become policy and compliance incidents. Primary home is still `DataOps` because its center of gravity is operational reliability.
- `semantic-agent` overlaps with `DataOps` and `Governance` because metadata, ontology, and regulatory memory support both operations and trust. Primary home is `Orchestration` because it is shared substrate first.
- `team-agent` overlaps with every category because it coordinates all of them. Primary home is `Orchestration` because its center of gravity is workflow routing and execution control.
- `kpi-agent` overlaps with `Analytics` because forecasting and alerting are analytic behaviors. Primary home is `Governance` because the tracked metrics are governance control metrics.
- `registry-agent` overlaps with `Governance` because model registries often participate in model-risk governance. Primary home is `Analytics` because the implemented purpose is search and benchmarking.
- `evidence-agent` overlaps with `Governance` because integrity and audit are part of evidence generation. Primary home is `Analytics` because the dominant behavior is study design, causal analysis, and reporting.
- `standard-agent` is likely to overlap with `Orchestration` once built because standards mapping and ontology work rely on semantic infrastructure. Primary home should still be `DataOps` if its operational charter is pipeline normalization and conformance.

## Recommended Fleet Overwatch Grouping

If Fleet Overwatch is updated to show category lanes, use this grouping:

- `DataOps Lane`: Quality, Search, Pipeline, Infra, Standard
- `Governance Lane`: Policy, Access, KPI
- `Analytics Lane`: Insights, Evidence, Marketplace, Registry
- `Orchestration Lane`: Semantic, Orchestrator

## Roadmap Persona Alignment

The mocked Governance UI personas fit into this same model:

| Roadmap Persona | Likely Category | Runtime Family |
|---|---|---|
| `Privacy Sentinel` | `Governance` | Policy + Access |
| `Quality Shepherd` | `DataOps` | Quality |
| `Commercial Spend Guard` | `Governance` | Policy + KPI |
| `HIPAA PII Redaction` | `Governance` | Policy + Access |
| `Clinical Integrity Audit` | `Analytics` | Evidence + Quality |
| `Protocol Governance Shell` | `Governance` | Policy + Evidence + Orchestrator |

The DataOps roadmap agents fit into the same model:

| Roadmap Persona | Likely Category | Runtime Family |
|---|---|---|
| `Pipeline Agent` | `DataOps` | Pipeline automation + self-healing orchestration |
| `Infra Agent` | `DataOps` | Infrastructure optimization + spend/performance tuning |
| `Standard Agent` | `DataOps` | Data standardization + semantic mapping + contract validation |

## Recommendation

Use this classification as the default everywhere:

- architecture diagrams
- Fleet Overwatch grouping
- readiness dashboards
- governance-agent implementation planning
- DataOps roadmap planning

If a future UI needs finer distinctions, add `secondary tags` rather than moving the primary category for the current platform agents.