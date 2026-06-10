# Diagram Specs for Helix OS Access-Quality-KPI Deck

## Diagram 1: Three-Agent Operating Model
```mermaid
flowchart LR
    U[Business User / Medical Affairs Leader]
    A[Access Agent]
    Q[Quality Agent]
    K[KPI Agent]
    G[Governance and Policy Spine]
    O[Audit and Observability]

    U --> A
    U --> Q
    U --> K

    A --> G
    Q --> G
    K --> G

    G --> O
    A --> O
    Q --> O
    K --> O
```

## Diagram 2: Sense-Model-Decide-Act
```mermaid
flowchart LR
    S[Sense\nRequests, telemetry, quality signals]
    M[Model\nIntent classification and synthesis]
    D[Decide\nPolicy checks and approval logic]
    H[Human Checkpoint\nApprove, modify, escalate]
    A[Act\nExecute and notify]
    L[Learn\nTrace, score, tune]

    S --> M --> D --> H --> A --> L --> S
```

## Diagram 3: Access Agent Decision Tree
```mermaid
flowchart TD
    R[Access Request]
    V[Validate role and payload]
    S[Compute sensitivity and role risk]
    T{Risk Score}
    AP[Approve\nTime-bound grant]
    MR[Manual Review\nEscalation queue]
    RJ[Reject\nPolicy violation]

    R --> V --> S --> T
    T -->|Low| AP
    T -->|Medium| MR
    T -->|High| RJ
```

## Diagram 4: Quality Agent Parallel Orchestration
```mermaid
flowchart LR
    I[Quality Request]
    C[Intent Classifier]
    W[Watchman Stream]
    AU[Auditor Stream]
    IN[Investigator Stream]
    SY[Synthesis]
    OUT[Recommendation and Remediation]

    I --> C
    C --> W
    C --> AU
    C --> IN
    W --> SY
    AU --> SY
    IN --> SY
    SY --> OUT
```

## Diagram 5: KPI Agent Decision Pipeline
```mermaid
flowchart LR
    QRY[Executive Question]
    IC[Intent Classification]
    MR[Metric Retrieval]
    NS[Narrative Synthesis]
    REC[Recommendation]

    QRY --> IC --> MR --> NS --> REC
```

## Diagram 6: Governance Envelope
```mermaid
flowchart TD
    IN[Input Request]
    DG[Deterministic Guardrails\nRole, schema, risk]
    AI[AI Inference Layer\nClassification, synthesis]
    GV[Governance Gate\nApproval needed?]
    EX[Execution]
    AL[Audit Log and Trace]

    IN --> DG --> AI --> GV --> EX --> AL
    DG --> AL
    AI --> AL
    GV --> AL
```

## Diagram 7: Reliability Sequence
```mermaid
sequenceDiagram
    participant User
    participant Agent
    participant Model
    participant Guardrail
    participant Audit

    User->>Agent: Request
    Agent->>Guardrail: Validate input and policy
    Guardrail-->>Agent: Pass
    Agent->>Model: Structured inference call
    alt Success
        Model-->>Agent: Result
        Agent->>Audit: Log decision and trace
        Agent-->>User: Recommendation
    else Timeout/Error
        Model-->>Agent: Failure
        Agent->>Agent: Retry/Fallback
        Agent->>Audit: Log degraded mode
        Agent-->>User: Safe fallback response
    end
```

## Diagram 8: End-User Workflow Storyboard
```mermaid
flowchart LR
    U[Medical Affairs Leader]
    C[Command Center Prompt]
    AC[Access Check]
    QA[Quality Analysis]
    KPI[KPI Interpretation]
    D[Decision Gate]
    ACT[Action Execution]
    REP[Traceable Report]

    U --> C --> AC --> QA --> KPI --> D --> ACT --> REP
```
