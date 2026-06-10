#!/usr/bin/env node

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Helix OS";
pres.company = "Helix OS";
pres.subject = "Top-20 Pharma Multi-Agent Architecture Framework";
pres.title = "Helix OS Multi-Agent Architecture Framework";
pres.lang = "en-US";

const colors = {
  navy: "0E1A2B",
  cobalt: "1D4ED8",
  sky: "93C5FD",
  white: "FFFFFF",
  slate: "334155",
  gray: "64748B",
  light: "F8FAFC",
  mint: "0EA5A4",
  amber: "F59E0B",
  rose: "E11D48"
};

const fonts = {
  title: 34,
  h2: 20,
  body: 14,
  small: 10
};

function addSpeakerNotes(slide, notes) {
  if (!notes) return;
  const lines = Array.isArray(notes) ? notes : [notes];
  if (typeof slide.addNotes === "function") {
    slide.addNotes(...lines.map((line) => String(line)));
  }
}

function addFrame(slide, title) {
  slide.background = { color: colors.white };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.68,
    fill: { color: colors.navy },
    line: { color: colors.navy }
  });
  slide.addText(title, {
    x: 0.45,
    y: 0.13,
    w: 11.8,
    h: 0.38,
    fontFace: "Calibri",
    fontSize: fonts.h2,
    bold: true,
    color: colors.white,
    margin: 0
  });
  slide.addText("Helix OS | Top-20 Pharma Architecture Framework", {
    x: 0.45,
    y: 7.18,
    w: 12.4,
    h: 0.2,
    fontFace: "Calibri",
    fontSize: fonts.small,
    color: colors.gray,
    margin: 0,
    align: "right"
  });
}

function addTitleSlide(title, subtitle, meta, notes) {
  const slide = pres.addSlide();
  slide.background = { color: colors.navy };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 0.16,
    h: 7.5,
    fill: { color: colors.mint },
    line: { color: colors.mint }
  });
  slide.addText(title, {
    x: 0.7,
    y: 1.8,
    w: 11.6,
    h: 1.4,
    fontFace: "Calibri",
    fontSize: fonts.title,
    bold: true,
    color: colors.white,
    margin: 0
  });
  slide.addText(subtitle, {
    x: 0.7,
    y: 3.3,
    w: 11.6,
    h: 0.8,
    fontFace: "Calibri",
    fontSize: 20,
    color: colors.sky,
    margin: 0
  });
  slide.addText(meta, {
    x: 0.7,
    y: 5.9,
    w: 11.6,
    h: 0.4,
    fontFace: "Calibri",
    fontSize: 12,
    color: colors.sky,
    margin: 0
  });

  addSpeakerNotes(slide, notes);
}

function addBulletsSlide(title, subtitle, bullets, notes) {
  const slide = pres.addSlide();
  addFrame(slide, title);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55,
      y: 0.92,
      w: 12.1,
      h: 0.38,
      fontFace: "Calibri",
      fontSize: 16,
      color: colors.slate,
      margin: 0
    });
  }

  const runs = [];
  bullets.forEach((b) => {
    runs.push({ text: `${b}\n`, options: { bullet: { indent: 20 } } });
  });

  slide.addText(runs, {
    x: 0.85,
    y: 1.45,
    w: 11.8,
    h: 5.6,
    fontFace: "Calibri",
    fontSize: fonts.body,
    color: colors.slate,
    valign: "top",
    margin: 1
  });

  addSpeakerNotes(slide, notes);
}

function addTwoColumnSlide(title, leftTitle, leftBullets, rightTitle, rightBullets, notes) {
  const slide = pres.addSlide();
  addFrame(slide, title);

  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.6,
    y: 1.0,
    w: 6.1,
    h: 5.9,
    rectRadius: 0.08,
    fill: { color: colors.light },
    line: { color: "D9E2EC", pt: 1 }
  });
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 6.95,
    y: 1.0,
    w: 5.75,
    h: 5.9,
    rectRadius: 0.08,
    fill: { color: colors.light },
    line: { color: "D9E2EC", pt: 1 }
  });

  slide.addText(leftTitle, {
    x: 0.85,
    y: 1.18,
    w: 5.7,
    h: 0.35,
    fontFace: "Calibri",
    fontSize: 16,
    bold: true,
    color: colors.cobalt,
    margin: 0
  });

  slide.addText(rightTitle, {
    x: 7.2,
    y: 1.18,
    w: 5.3,
    h: 0.35,
    fontFace: "Calibri",
    fontSize: 16,
    bold: true,
    color: colors.cobalt,
    margin: 0
  });

  const leftRuns = [];
  leftBullets.forEach((b) => leftRuns.push({ text: `${b}\n`, options: { bullet: { indent: 18 } } }));
  const rightRuns = [];
  rightBullets.forEach((b) => rightRuns.push({ text: `${b}\n`, options: { bullet: { indent: 18 } } }));

  slide.addText(leftRuns, {
    x: 0.95,
    y: 1.65,
    w: 5.55,
    h: 5.05,
    fontFace: "Calibri",
    fontSize: 13,
    color: colors.slate,
    valign: "top"
  });

  slide.addText(rightRuns, {
    x: 7.3,
    y: 1.65,
    w: 5.1,
    h: 5.05,
    fontFace: "Calibri",
    fontSize: 13,
    color: colors.slate,
    valign: "top"
  });

  addSpeakerNotes(slide, notes);
}

function addHeatmapSlide(notes) {
  const slide = pres.addSlide();
  addFrame(slide, "Slide 7 | Consolidated 7-Layer Maturity-Fit-Risk Heatmap");

  slide.addText("Illustrative board-ready heatmap scaffold (fill with workshop scores)", {
    x: 0.6,
    y: 0.92,
    w: 12,
    h: 0.3,
    fontFace: "Calibri",
    fontSize: 15,
    color: colors.slate
  });

  const rows = [
    "1 Business Capability & Value",
    "2 Experience & Persona Interaction",
    "3 Orchestration & Coordination",
    "4 Human-in-the-Loop Operating Model",
    "5 Agent Lifecycle & Observability",
    "6 Data, Knowledge & Memory",
    "7 Governance, Risk & Controls"
  ];
  const cols = ["Strategic Fit", "Maturity", "Risk Exposure", "Composite", "Confidence"];

  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.6,
    y: 1.35,
    w: 12.1,
    h: 5.6,
    fill: { color: colors.white },
    line: { color: "CBD5E1", pt: 1 }
  });

  slide.addText("Layer", {
    x: 0.75,
    y: 1.48,
    w: 4.3,
    h: 0.3,
    fontFace: "Calibri",
    fontSize: 12,
    bold: true,
    color: colors.slate
  });

  cols.forEach((c, i) => {
    slide.addText(c, {
      x: 4.9 + i * 1.5,
      y: 1.48,
      w: 1.45,
      h: 0.3,
      fontFace: "Calibri",
      fontSize: 11,
      bold: true,
      align: "center",
      color: colors.slate
    });
  });

  const bandColors = [colors.mint, colors.amber, colors.rose];
  rows.forEach((r, i) => {
    const y = 1.86 + i * 0.67;
    slide.addText(r, {
      x: 0.75,
      y,
      w: 4.1,
      h: 0.28,
      fontFace: "Calibri",
      fontSize: 10,
      color: colors.slate
    });

    for (let j = 0; j < 4; j += 1) {
      slide.addShape(pres.shapes.RECTANGLE, {
        x: 4.95 + j * 1.5,
        y,
        w: 1.35,
        h: 0.28,
        fill: { color: bandColors[(i + j) % 3] },
        line: { color: "FFFFFF", pt: 0.5 }
      });
    }

    slide.addText(i % 2 === 0 ? "H" : "M", {
      x: 10.98,
      y,
      w: 1.2,
      h: 0.28,
      fontFace: "Calibri",
      fontSize: 10,
      align: "center",
      color: colors.slate
    });
  });

  slide.addText("Legend: Green = strong, Amber = mixed, Red = high concern. Heatmap is a sequencing and risk-governance instrument.", {
    x: 0.75,
    y: 7.02,
    w: 11.8,
    h: 0.2,
    fontFace: "Calibri",
    fontSize: 10,
    color: colors.gray
  });

  addSpeakerNotes(slide, notes);
}

addTitleSlide(
  "Helix OS Multi-Agent Architecture Framework",
  "Top-20 Pharma Enterprise Positioning and 6-18 Month Industrialization Roadmap",
  "Client-facing strategy deck | June 2026",
  [
    "Set context: this is a board-level architecture and investment narrative.",
    "Position Helix OS as a holistic accelerator suite for top-20 pharma.",
    "Frame outcome: align speed, governance, and enterprise scalability."
  ]
);

addBulletsSlide(
  "Slide 1 | Context and Mandate",
  "Why this architecture decision must be made now",
  [
    "Helix OS already operates as a Unified CDO Operating System with Mission Control, Evidence Center, Quality Center, Access Control, Policy Center, and Marketplace.",
    "Platform scale today: 11 platform agents and 50+ specialized sub-agents coordinated through hierarchical orchestration.",
    "Core differentiator: governed execution for regulated pharma workflows (RWE studies, protocol gating, access certification, compliance reporting).",
    "Decision objective: fund enterprise-scale rollout of Helix accelerators without compromising auditability or control posture."
  ],
  [
    "Emphasize urgency: pilot-to-production transition is where most programs fail.",
    "State that Helix addresses enterprise adoption constraints, not just model quality.",
    "Anchor in regulated workflow realities."
  ]
);

addBulletsSlide(
  "Slide 2 | Decision Frame",
  "What this deck enables executives and enterprise architects to decide",
  [
    "Whether to scale Helix OS as the enterprise AI operating layer for CDO, governance, and research operations.",
    "How to sequence Maestro orchestration hardening, HITL operating controls, and lifecycle observability baselines over 6-18 months.",
    "How to prioritize DataOps, Governance, Analytics, and Orchestration lanes without creating control debt.",
    "Where confidence and evidence are sufficient for aggressive scaling versus staged rollout."
  ],
  [
    "Use this as a decision contract for funding and governance.",
    "Call out that confidence markers determine pacing, not just scores.",
    "Set expectation: this is sequencing logic, not feature prioritization."
  ]
);

addBulletsSlide(
  "Slide 3 | Canonical 7-Layer Target-State Model",
  "Reference model used for neutral benchmarking and Helix overlay",
  [
    "1. Business Capability and Value",
    "2. Experience and Persona Interaction",
    "3. Orchestration and Coordination",
    "4. Human-in-the-Loop Operating Model",
    "5. Agent Lifecycle and Observability",
    "6. Data, Knowledge, and Memory",
    "7. Governance, Risk, and Controls",
    "Helix mapping anchor: Maestro and platform-agent fleet operate across Layers 3-7 with explicit policy and telemetry hooks."
  ],
  [
    "Walk the layers quickly from value to controls.",
    "Note: each capability has one ownership layer to avoid ambiguity.",
    "This model enables objective comparison across programs and domains."
  ]
);

addBulletsSlide(
  "Slide 4 | Layer Boundary Rules and Anti-Patterns",
  "Preserve architectural clarity before scoring and investment decisions",
  [
    "Each capability has a single system-of-record layer ownership.",
    "Cross-layer contributions are allowed, cross-layer ownership ambiguity is not.",
    "Anti-pattern: bypassing Maestro routing with ad hoc agent-to-agent calls that evade governance hooks.",
    "Anti-pattern: scaling Snowflake/Databricks/Azure AD connectors without standardized access, quality, and lineage controls.",
    "Anti-pattern: presenting Discovery Lab velocity as equivalent to Evidence Studio regulatory readiness."
  ],
  [
    "Stress that boundary ambiguity creates governance and accountability failures.",
    "Use anti-patterns as non-negotiable guardrails before scale-out.",
    "Connect to risk posture and auditability."
  ]
);

addTwoColumnSlide(
  "Slide 5 | Helix Accelerator Stack",
  "Accelerator Portfolio",
  [
    "Architecture accelerators: canonical governance and semantic-layer patterns",
    "Customizable modules: Command Center, Evidence Center, Quality, Access, Policy, Marketplace",
    "Multi-agent design: Maestro + platform fleet (Quality, Policy, Access, KPI, Search, Insights, Evidence, Marketplace, Registry, Semantic, Team)",
    "Generative UI: persona modes for management, operations, analyst, scientist, compliance",
    "MCP servers: governed capability exposure and tool-use constraints",
    "Enterprise data connectors: PubMed, ClinicalTrials.gov, Cochrane, Snowflake, Databricks, Azure AD"
  ],
  "Integration and Outcomes",
  [
    "Unified orchestration/control fabric through LangGraph + AbstractOrchestrator middleware",
    "Shared lifecycle governance: guardrails, reasoning traces, checkpointed execution",
    "Unified data/knowledge/memory pathways via EASL semantic substrate",
    "Outcome: faster deployment of regulatory-grade workflows (RWE, protocol governance, access certification)",
    "Outcome: cross-domain reuse with lower governance drift",
    "Outcome: board-grade traceability and stronger risk posture at scale"
  ],
  [
    "Position this as one integrated system, not six disconnected products.",
    "Explain multiplicative effect when accelerators share governance fabric.",
    "Anchor to enterprise outcomes, not technical novelty."
  ]
);

addBulletsSlide(
  "Slide 6 | Composite Score Method and Weighting",
  "Scoring model used for investment sequencing decisions",
  [
    "Composite = Strategic Fit x 0.50 + Maturity x 0.30 + Risk Exposure x 0.20",
    "Strategic Fit: impact on CDO priorities (governance health, evidence velocity, access safety, value realization)",
    "Maturity: repeatability across Helix modules and platform-agent lanes",
    "Risk Exposure: residual GxP/compliance/operational risk after controls",
    "Scale: 1 (low/emerging/high-risk) to 3 (strong/industrialized/low-risk)",
    "Every score requires rationale plus Helix evidence anchors (agent telemetry, policy coverage, incident posture, adoption metrics) and confidence marker"
  ],
  [
    "Strategic fit is weighted highest because enterprise value is the first filter.",
    "Risk and maturity protect against scaling fragile capabilities.",
    "Confidence markers prevent false precision in executive decisions."
  ]
);

addHeatmapSlide([
  "Read heatmap diagonally for portfolio posture, vertically for layer actions.",
  "Highlight dependency-critical low-score layers that must move first.",
  "Reinforce: this is a sequencing tool, not a team performance scorecard."
]);

addThreeColumnSynthesis([
  "Convert analysis into a clear funding posture recommendation.",
  "Make trade-offs explicit: speed, control, and confidence must be balanced intentionally.",
  "Bridge directly into deep dives and roadmap waves."
]);

function addThreeColumnSynthesis(notes) {
  const slide = pres.addSlide();
  addFrame(slide, "Slide 8 | Cross-Layer Insight Synthesis");
  slide.addText("From analytic outputs to funding posture options", {
    x: 0.6,
    y: 0.92,
    w: 12,
    h: 0.3,
    fontFace: "Calibri",
    fontSize: 15,
    color: colors.slate
  });

  const blocks = [
    {
      x: 0.6,
      title: "Strength Concentration",
      points: [
        "Leverage is strongest where orchestration and reusable capability pathways are operational.",
        "Generative UI and modular domains amplify adoption when governance fabric is present."
      ]
    },
    {
      x: 4.55,
      title: "Risk Concentration",
      points: [
        "Risk accumulates where governance, lifecycle controls, and HITL design lag rollout speed.",
        "Connector growth without quality and access controls raises compliance exposure."
      ]
    },
    {
      x: 8.5,
      title: "Sequencing Thesis",
      points: [
        "Sequence 1: stabilize control-plane and data-governance foundations.",
        "Sequence 2: scale reusable modules with confidence-gated rollout.",
        "Sequence 3: institutionalize cross-domain reuse for portfolio leverage."
      ]
    }
  ];

  blocks.forEach((b) => {
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: b.x,
      y: 1.35,
      w: 3.75,
      h: 5.4,
      rectRadius: 0.06,
      fill: { color: colors.light },
      line: { color: "D9E2EC", pt: 1 }
    });
    slide.addText(b.title, {
      x: b.x + 0.18,
      y: 1.55,
      w: 3.35,
      h: 0.35,
      fontFace: "Calibri",
      fontSize: 14,
      bold: true,
      color: colors.cobalt
    });
    const runs = [];
    b.points.forEach((p) => runs.push({ text: `${p}\n`, options: { bullet: { indent: 16 } } }));
    slide.addText(runs, {
      x: b.x + 0.2,
      y: 2.05,
      w: 3.3,
      h: 4.45,
      fontFace: "Calibri",
      fontSize: 12,
      color: colors.slate
    });
  });

  addSpeakerNotes(slide, notes);
}

const commonDataSpectrum = [
  "Data governance",
  "Data quality management",
  "Data access",
  "Data gap assessment",
  "Data operations",
  "Enterprise data management"
];

addBulletsSlide(
  "Slide 9 | Deep Dive: Orchestration Current State",
  "Reliability and policy-aware routing baseline",
  [
    "Current profile: Maestro router/dispatcher/synthesizer with platform-agent dispatch across quality, policy, access, evidence, and analytics pathways.",
    "Observed gaps: cross-agent dependency visibility and exception routing standardization under peak workflow concurrency.",
    `Coverage lens: ${commonDataSpectrum.join(", ")}.`,
    "Checkpoint: validate orchestration behavior against regulated pathways (evidence generation, policy escalation, JIT access)."
  ],
  [
    "Set baseline strengths and expose control-plane reliability gaps.",
    "Confirm six-domain data-control lens is explicitly applied.",
    "Prepare audience for target-gap decisions."
  ]
);

addBulletsSlide(
  "Slide 10 | Deep Dive: Orchestration Gap Logic",
  "Target-state deltas against enterprise benchmark",
  [
    "Gap: policy decisions are not uniformly surfaced at Maestro orchestration boundaries.",
    "Gap: confidence signaling and fallback semantics vary across LangGraph and headless orchestrator paths.",
    "Gap: data gap propagation from search/evidence flows into downstream decision cards is inconsistent.",
    "Decision: prioritize orchestration control contracts and confidence telemetry before scale-out."
  ],
  [
    "Explain why routing consistency and confidence signaling are gating constraints.",
    "Tie data-gap propagation to executive confidence in outcomes.",
    "Conclude with control-contract standardization as first action."
  ]
);

addBulletsSlide(
  "Slide 11 | Deep Dive: Orchestration Industrialization Actions",
  "Directional action set for 6-18 month impact",
  [
    "Action: standardize Maestro policy-aware routing and failure-handling contracts across all platform agents.",
    "Action: enforce quality/access guardrails at orchestration gates for connector-driven workflows.",
    "Action: operationalize lineage-aware telemetry for orchestration decisions and retries.",
    "Expected effect: lower disruption, higher predictability, and traceable control-plane behavior."
  ],
  [
    "Frame actions as platform standards, not one-off fixes.",
    "Show direct linkage between actions and operational resilience gains.",
    "Bridge to HITL operating model dependencies."
  ]
);

addBulletsSlide(
  "Slide 12 | Deep Dive: HITL Current State",
  "Approval topology and intervention model baseline",
  [
    "Current profile: structured approvals in access certification, policy exceptions, and evidence-stage transitions.",
    "Observed gaps in role accountability consistency across management, operations, scientist, and compliance personas.",
    "Observed gaps in escalation response-time standards and closure evidence tracking.",
    `Coverage lens: ${commonDataSpectrum.join(", ")}.`
  ],
  [
    "Clarify where HITL is strong and where accountability is fragmented.",
    "Call out escalation inconsistencies as enterprise risk multipliers.",
    "Keep focus on regulated decision pathways."
  ]
);

addBulletsSlide(
  "Slide 13 | Deep Dive: HITL Gap Logic",
  "Target-state design for enterprise operating reliability",
  [
    "Gap: intervention triggers and risk tiers are not normalized across Command Center, Evidence Studio, and Access workflows.",
    "Gap: access and data stewardship responsibilities vary by workflow owner and domain.",
    "Gap: quality remediation handoffs between Quality and Governance lanes are inconsistent.",
    "Decision: establish enterprise HITL operating standards before broad rollout expansion."
  ],
  [
    "Tie intervention standardization to governance quality and speed.",
    "Connect quality remediation ownership to enterprise operating reliability.",
    "Conclude with standardization before expansion."
  ]
);

addBulletsSlide(
  "Slide 14 | Deep Dive: HITL Industrialization Actions",
  "Directional action set for controlled scale",
  [
    "Action: define enterprise HITL role taxonomy and RACI contracts across six Helix personas.",
    "Action: codify escalation paths with SLA-backed response standards and closure evidence.",
    "Action: tie approvals to quality/access/gap checkpoints across DataOps and Governance lanes.",
    "Expected effect: stronger accountability and lower control variance during scale."
  ],
  [
    "Show how RACI plus SLA create predictable human control loops.",
    "Link approval checkpoints to data quality and access policy enforcement.",
    "Bridge to lifecycle governance readiness."
  ]
);

addBulletsSlide(
  "Slide 15 | Deep Dive: Lifecycle and Observability Current State",
  "Release safety, telemetry, and auditability baseline",
  [
    "Current profile: lifecycle controls exist across platform agents with uneven depth by lane.",
    "Current profile: reasoning traces and middleware telemetry exist but coverage depth varies.",
    "Observed gap: rollback and confidence policies are not uniformly enforced across module boundaries.",
    `Coverage lens: ${commonDataSpectrum.join(", ")}.`
  ],
  [
    "Explain uneven lifecycle discipline as a trust and scale constraint.",
    "Identify observability blind spots at integration boundaries.",
    "Set up gap logic for industrial governance."
  ]
);

addBulletsSlide(
  "Slide 16 | Deep Dive: Lifecycle and Observability Gap Logic",
  "What must change to achieve industrial discipline",
  [
    "Gap: release-gate criteria are not consistently tied to risk tiers across all 11 platform agents.",
    "Gap: operational SLOs and incident runbooks are not yet standardized across DataOps/Governance/Analytics lanes.",
    "Gap: metadata and lineage coverage is insufficient for board-grade traceability in connector-heavy workflows.",
    "Decision: prioritize governance-aligned lifecycle baselines before acceleration."
  ],
  [
    "Highlight release-gate and SLO standardization as mandatory scale enablers.",
    "Tie metadata and lineage maturity to board-level traceability requirements.",
    "Conclude with governance-first lifecycle baselining."
  ]
);

addBulletsSlide(
  "Slide 17 | Deep Dive: Lifecycle and Observability Actions",
  "Directional action set and expected outcomes",
  [
    "Action: establish standardized release, rollback, and audit gates across LangGraph and headless orchestrators.",
    "Action: implement consistent observability schema across platform agents, sub-agents, and enterprise connectors.",
    "Action: align data-operations SLOs with enterprise incident management and governance reporting.",
    "Expected effect: higher trust, faster recovery, and lower residual governance risk."
  ],
  [
    "Present actions as operationalized discipline, not incremental polish.",
    "Connect to measurable recovery, trust, and risk outcomes.",
    "Bridge directly into roadmap waves."
  ]
);

addBulletsSlide(
  "Slide 18 | 6-18 Month Industrialization Roadmap",
  "Three-wave strategy grounded in score and dependency logic",
  [
    "Wave 1 (0-6 months): harden Maestro control plane, baseline telemetry, and connector governance contracts.",
    "Wave 2 (6-12 months): governed scale via HITL standardization and lifecycle controls across modules.",
    "Wave 3 (12-18 months): institutionalized differentiation via adaptive policy orchestration and cross-domain reuse.",
    "Roadmap principle: optimize for enterprise adoption plus control integrity, not feature velocity alone."
  ],
  [
    "Explain why wave transitions are evidence-gated, not calendar-driven.",
    "Reinforce dependency-aware sequencing from deep-dive findings.",
    "Set expectation for quarterly governance checkpoints."
  ]
);

addTwoColumnSlide(
  "Slide 19 | Investment Priority Matrix",
  "Priority and Dependency View",
  [
    "Tier A: dependency-critical control layers (Maestro policy contracts, HITL standards, lifecycle gates).",
    "Tier B: high-leverage accelerators (Evidence, Insights, Marketplace, Registry) with managed risk.",
    "Tier C: opportunistic expansions after baseline hardening (new connectors, advanced simulations, extended automation).",
    "Use confidence markers and telemetry movement to tune pacing."
  ],
  "Portfolio Actions",
  [
    "Protect control-plane and data-governance budget from scope churn.",
    "Stage expansion by workflow criticality (regulatory evidence, access certification, quality remediation).",
    "Link releases to measurable reliability, adoption, and risk indicators.",
    "Run executive wave-transition reviews with explicit risk acceptance decisions."
  ],
  [
    "Prioritize dependency-critical control layers even when they are less visible.",
    "Tie allocation to reliability and risk indicators, not narrative momentum.",
    "Prepare final decision package on funding posture."
  ]
);

addBulletsSlide(
  "Slide 20 | Executive Decision Package",
  "Funding posture options and governance implications",
  [
    "Option 1: Control-first acceleration (lowest risk, slower expansion).",
    "Option 2: Balanced acceleration (recommended default for Top-20 enterprise rollouts).",
    "Option 3: Aggressive acceleration with explicit risk acceptance.",
    "Decision ask: approve phased funding and governance guardrails for Helix OS 6-18 month enterprise execution."
  ],
  [
    "State recommendation: balanced acceleration as default for enterprise rollout.",
    "Confirm governance guardrails and confidence-gated funding releases.",
    "Close with explicit approval asks and next governance cadence."
  ]
);

const outPath = "artifacts/helix-os-top20-pharma-multi-agent-architecture-framework.pptx";
pres.writeFile({ fileName: outPath }).then(() => {
  console.log(`Generated: ${outPath}`);
});
