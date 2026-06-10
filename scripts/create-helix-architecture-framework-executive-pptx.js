#!/usr/bin/env node

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Helix OS";
pres.company = "Helix OS";
pres.subject = "Top-20 Pharma Multi-Agent Architecture Executive Summary";
pres.title = "Helix OS Multi-Agent Architecture Executive Cut";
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
    fontSize: 20,
    bold: true,
    color: colors.white,
    margin: 0
  });
  slide.addText("Helix OS | Executive Cut", {
    x: 0.45,
    y: 7.18,
    w: 12.4,
    h: 0.2,
    fontFace: "Calibri",
    fontSize: 10,
    color: colors.gray,
    margin: 0,
    align: "right"
  });
}

function addTitle(title, subtitle, notes) {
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
    y: 2,
    w: 11.6,
    h: 1.2,
    fontFace: "Calibri",
    fontSize: 34,
    bold: true,
    color: colors.white,
    margin: 0
  });
  slide.addText(subtitle, {
    x: 0.7,
    y: 3.25,
    w: 11.6,
    h: 0.7,
    fontFace: "Calibri",
    fontSize: 20,
    color: colors.sky,
    margin: 0
  });
  addSpeakerNotes(slide, notes);
}

function addBullets(title, subtitle, bullets, notes) {
  const slide = pres.addSlide();
  addFrame(slide, title);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55,
      y: 0.92,
      w: 12.1,
      h: 0.35,
      fontFace: "Calibri",
      fontSize: 16,
      color: colors.slate
    });
  }
  const runs = [];
  bullets.forEach((b) => runs.push({ text: `${b}\n`, options: { bullet: { indent: 20 } } }));
  slide.addText(runs, {
    x: 0.85,
    y: 1.4,
    w: 11.8,
    h: 5.8,
    fontFace: "Calibri",
    fontSize: 14,
    color: colors.slate,
    valign: "top"
  });
  addSpeakerNotes(slide, notes);
}

function addTwoCol(title, leftTitle, leftItems, rightTitle, rightItems, notes) {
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
    color: colors.cobalt
  });
  slide.addText(rightTitle, {
    x: 7.2,
    y: 1.18,
    w: 5.3,
    h: 0.35,
    fontFace: "Calibri",
    fontSize: 16,
    bold: true,
    color: colors.cobalt
  });

  const leftRuns = [];
  leftItems.forEach((b) => leftRuns.push({ text: `${b}\n`, options: { bullet: { indent: 18 } } }));
  const rightRuns = [];
  rightItems.forEach((b) => rightRuns.push({ text: `${b}\n`, options: { bullet: { indent: 18 } } }));

  slide.addText(leftRuns, {
    x: 0.95,
    y: 1.62,
    w: 5.55,
    h: 5.1,
    fontFace: "Calibri",
    fontSize: 13,
    color: colors.slate,
    valign: "top"
  });

  slide.addText(rightRuns, {
    x: 7.3,
    y: 1.62,
    w: 5.1,
    h: 5.1,
    fontFace: "Calibri",
    fontSize: 13,
    color: colors.slate,
    valign: "top"
  });

  addSpeakerNotes(slide, notes);
}

addTitle(
  "Helix OS Multi-Agent Architecture",
  "Executive 10-Slide Decision Cut for Top-20 Pharma",
  [
    "This is the condensed executive narrative for funding decisions.",
    "We focus on sequencing, risk posture, and outcomes."
  ]
);

addBullets(
  "1 | Decision Context",
  "Why this decision matters now",
  [
    "Helix OS already runs as a Unified CDO Operating System with Command Center, Evidence Center, Quality, Access, Policy, and Marketplace modules.",
    "Platform scale today: 11 platform agents + 50+ specialized sub-agents.",
    "Top-20 pharma decision: scale this governed operating model beyond pilots.",
    "Objective: fund enterprise growth while preserving traceability and control integrity."
  ],
  [
    "Anchor urgency in regulated workflow scale pressure.",
    "Set expectation for enterprise-level, not team-level, decisions."
  ]
);

addBullets(
  "2 | Canonical 7-Layer Model",
  "Reference architecture for objective benchmarking",
  [
    "Business Capability and Value",
    "Experience and Persona Interaction",
    "Orchestration and Coordination",
    "Human-in-the-Loop Operating Model",
    "Agent Lifecycle and Observability",
    "Data, Knowledge, and Memory",
    "Governance, Risk, and Controls",
    "Helix mapping anchor: Maestro orchestration + platform-agent fleet spans Layers 3-7 with policy and telemetry hooks."
  ],
  [
    "Use this model to prevent scope drift and ownership ambiguity.",
    "All subsequent scoring and sequencing derive from these layers."
  ]
);

addTwoCol(
  "3 | Helix Accelerator Stack",
  "Portfolio",
  [
    "Architecture accelerators",
    "Functional modules: Command Center, Evidence, Quality, Access, Policy, Marketplace",
    "Multi-agent design: Maestro + 11 platform agents",
    "Generative UI across six personas",
    "MCP servers for governed capability exposure",
    "Connectors: PubMed, ClinicalTrials.gov, Cochrane, Snowflake, Databricks, Azure AD"
  ],
  "Operating Impact",
  [
    "Unified orchestration and governance fabric",
    "Shared lifecycle and observability controls",
    "Faster regulated deployment (RWE, protocol governance, access certification)",
    "Higher reuse with lower control debt"
  ],
  [
    "Present Helix as an integrated operating model, not a tool catalog.",
    "Tie directly to enterprise outcomes and risk posture."
  ]
);

addBullets(
  "4 | Composite Score Method",
  "How we translate architecture reality into investment decisions",
  [
    "Composite = Strategic Fit x 0.50 + Maturity x 0.30 + Risk Exposure x 0.20",
    "Scores use 1-3 scale with Helix evidence anchors and confidence markers.",
    "Higher score does not always imply first funding if dependency-critical control layers are weak.",
    "Method is for sequencing and governance, not grading teams."
  ],
  [
    "Explain weighting rationale quickly.",
    "Call out confidence markers as pacing controls."
  ]
);

addBullets(
  "5 | Heatmap Summary",
  "Where strength and risk are concentrated",
  [
    "Strength clusters in orchestration and reusable module pathways.",
    "Risk clusters where governance, lifecycle, and data controls lag rollout ambition.",
    "Dependency-critical low-score layers (control plane, HITL, lifecycle gates) must be funded first.",
    "Heatmap is a decision instrument for risk-aware sequencing."
  ],
  [
    "Read diagonally for portfolio posture, vertically for action priorities.",
    "Use this slide to justify sequencing logic."
  ]
);

addBullets(
  "6 | Cross-Layer Synthesis",
  "Where to accelerate, where to de-risk",
  [
    "Accelerate: reusable orchestration and module pathways (Evidence, Insights, Marketplace).",
    "De-risk: governance, HITL controls, lifecycle consistency.",
    "Sequence 1: stabilize Maestro control and data governance foundations.",
    "Sequence 2-3: scale and institutionalize cross-domain reuse."
  ],
  [
    "Convert analysis into clear options for funding posture.",
    "Make trade-offs explicit and intentional."
  ]
);

addBullets(
  "7 | Deep-Dive Findings (Condensed)",
  "Orchestration, HITL, Lifecycle/Observability",
  [
    "Orchestration: standardize Maestro policy contracts and failure handling.",
    "HITL: normalize RACI, escalation SLAs, and intervention triggers across six personas.",
    "Lifecycle: enforce release/rollback gates and observability schema consistency across all platform agents.",
    "All deep dives include full-spectrum data-control lens: governance, quality, access, gaps, operations, enterprise data management."
  ],
  [
    "Keep this concise: show that each deep dive produced action-oriented outputs.",
    "Reinforce full-spectrum data-control coverage."
  ]
);

addBullets(
  "8 | 6-18 Month Roadmap",
  "Three-wave industrialization plan",
  [
    "Wave 1: Maestro control-plane and observability baseline hardening.",
    "Wave 2: governed scale via lifecycle and HITL operating standards.",
    "Wave 3: adaptive policy and portfolio-wide reuse institutionalization.",
    "Wave transitions are evidence-gated with quarterly governance reviews."
  ],
  [
    "Emphasize evidence gates over calendar-only execution.",
    "Tie wave transitions to measurable reliability and risk signals."
  ]
);

addTwoCol(
  "9 | Investment Matrix and Decision Ask",
  "Funding Logic",
  [
    "Tier A: dependency-critical control layers first",
    "Tier B: high-leverage acceleration layers",
    "Tier C: opportunistic enhancements",
    "Confidence-driven pacing and validation gates"
  ],
  "Executive Ask",
  [
    "Approve canonical model and scoring method",
    "Approve Helix accelerator-stack positioning",
    "Approve phased funding posture",
    "Approve quarterly governance cadence"
  ],
  [
    "End with explicit approvals required from leadership.",
    "Recommend balanced acceleration unless risk appetite is explicitly higher."
  ]
);

const outPath = "artifacts/helix-os-top20-pharma-multi-agent-architecture-framework-executive-10.pptx";
pres.writeFile({ fileName: outPath }).then(() => {
  console.log(`Generated: ${outPath}`);
});
