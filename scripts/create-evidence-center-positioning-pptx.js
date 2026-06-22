#!/usr/bin/env node

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Helix OS";
pres.company = "Helix OS";
pres.subject = "Evidence Center Overview and Positioning";
pres.title = "Helix OS Evidence Center";
pres.lang = "en-US";
pres.revision = "1";

const c = {
  navy: "0E1A2B",
  blue: "1D4ED8",
  cyan: "0EA5E9",
  teal: "0F766E",
  sky: "E0F2FE",
  mint: "D1FAE5",
  slate900: "0F172A",
  slate700: "334155",
  slate500: "64748B",
  slate200: "E2E8F0",
  slate100: "F1F5F9",
  white: "FFFFFF",
  amber: "B45309",
  amberBg: "FEF3C7",
};

const font = {
  header: "Calibri",
  body: "Calibri",
};

function titleSlide(title, subtitle, kicker) {
  const s = pres.addSlide();
  s.background = { color: c.navy };

  s.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 0.16,
    h: 5.63,
    fill: { color: c.cyan },
    line: { color: c.cyan, pt: 0 },
  });

  s.addText(kicker, {
    x: 0.5,
    y: 0.55,
    w: 8.9,
    h: 0.3,
    fontFace: font.body,
    fontSize: 12,
    color: "93C5FD",
    bold: true,
    charSpace: 1.2,
    valign: "mid",
  });

  s.addText(title, {
    x: 0.5,
    y: 1.2,
    w: 9.0,
    h: 1.25,
    fontFace: font.header,
    fontSize: 43,
    bold: true,
    color: c.white,
    valign: "mid",
  });

  s.addText(subtitle, {
    x: 0.5,
    y: 2.62,
    w: 9.0,
    h: 0.85,
    fontFace: font.body,
    fontSize: 20,
    color: "BFDBFE",
    valign: "mid",
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.5,
    y: 4.52,
    w: 4.9,
    h: 0.56,
    fill: { color: "1E3A8A", transparency: 25 },
    line: { color: "60A5FA", pt: 1 },
    radius: 0.08,
  });

  s.addText("Evidence Agent + Foresight + Cohort Builder + Variable Library", {
    x: 0.72,
    y: 4.66,
    w: 4.46,
    h: 0.26,
    fontFace: font.body,
    fontSize: 12,
    color: c.white,
    bold: true,
    align: "center",
  });
}

function contentSlide(title, subtitle) {
  const s = pres.addSlide();
  s.background = { color: c.white };

  s.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.78,
    fill: { color: c.navy },
    line: { color: c.navy, pt: 0 },
  });

  s.addText(title, {
    x: 0.45,
    y: 0.13,
    w: 7.5,
    h: 0.38,
    fontFace: font.header,
    fontSize: 26,
    bold: true,
    color: c.white,
    valign: "mid",
  });

  if (subtitle) {
    s.addText(subtitle, {
      x: 0.45,
      y: 0.95,
      w: 9.1,
      h: 0.4,
      fontFace: font.body,
      fontSize: 14,
      color: c.slate700,
      valign: "mid",
    });
  }

  return s;
}

function addPill(slide, text, x, y, bg = c.slate100, fg = c.slate700) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x,
    y,
    w: 2.15,
    h: 0.33,
    fill: { color: bg },
    line: { color: bg, pt: 0 },
    radius: 0.06,
  });
  slide.addText(text, {
    x: x + 0.08,
    y: y + 0.07,
    w: 1.99,
    h: 0.18,
    fontFace: font.body,
    fontSize: 10,
    color: fg,
    bold: true,
    align: "center",
  });
}

function addCard(slide, opts) {
  const { x, y, w, h, title, body, accent = c.blue } = opts;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x,
    y,
    w,
    h,
    fill: { color: c.white },
    line: { color: c.slate200, pt: 1 },
    radius: 0.08,
    shadow: { type: "outer", color: "94A3B8", blur: 2, angle: 45, distance: 2, opacity: 0.2 },
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x,
    y,
    w: 0.06,
    h,
    fill: { color: accent },
    line: { color: accent, pt: 0 },
  });
  slide.addText(title, {
    x: x + 0.16,
    y: y + 0.12,
    w: w - 0.24,
    h: 0.3,
    fontFace: font.header,
    fontSize: 15,
    bold: true,
    color: c.slate900,
  });
  slide.addText(body, {
    x: x + 0.16,
    y: y + 0.46,
    w: w - 0.24,
    h: h - 0.56,
    fontFace: font.body,
    fontSize: 12,
    color: c.slate700,
    valign: "top",
    breakLine: true,
  });
}

function addFooter(slide, text = "Helix OS Evidence Center | Overview + Positioning") {
  slide.addText(text, {
    x: 0.45,
    y: 5.33,
    w: 9.2,
    h: 0.18,
    fontFace: font.body,
    fontSize: 9,
    color: c.slate500,
    align: "right",
  });
}

// Slide 1

titleSlide(
  "Evidence Center",
  "Overview and Positioning Deck",
  "CDO OPERATING SYSTEM | EXECUTIVE POSITIONING"
);

// Slide 2
{
  const s = contentSlide(
    "Why Evidence Center, Why Now",
    "Move from fragmented evidence handling to a connected evidence operating system that improves portfolio decisions."
  );

  addCard(s, {
    x: 0.45,
    y: 1.45,
    w: 3.05,
    h: 2.02,
    title: "Current Pain",
    body:
      "IEP plans, medical intelligence, and scientific signals live in different workflows.\n\nPrioritization and hypothesis setting depend on manual synthesis.",
    accent: c.amber,
  });

  addCard(s, {
    x: 3.58,
    y: 1.45,
    w: 3.05,
    h: 2.02,
    title: "Platform Answer",
    body:
      "Evidence Agent connects cross-domain evidence into a single decision context.\n\nForesight + agentic tools reduce cycle time without reducing governance.",
    accent: c.blue,
  });

  addCard(s, {
    x: 6.71,
    y: 1.45,
    w: 2.84,
    h: 2.02,
    title: "Business Outcome",
    body:
      "Better study bets\nFaster hypothesis loops\nHigher execution confidence\nLower late-stage rework",
    accent: c.teal,
  });

  addPill(s, "Speed", 0.45, 3.75, c.sky, c.blue);
  addPill(s, "Scientific Confidence", 2.75, 3.75, c.mint, c.teal);
  addPill(s, "Regulated Governance", 5.05, 3.75, c.slate100, c.slate700);
  addPill(s, "Portfolio Value", 7.35, 3.75, c.sky, c.blue);
  addFooter(s);
}

// Slide 3
{
  const s = contentSlide(
    "Positioning Statement",
    "Evidence Center is the evidence decision layer for Medical Affairs and Clinical Development."
  );

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.75,
    y: 1.5,
    w: 8.55,
    h: 2.15,
    fill: { color: "F8FAFC" },
    line: { color: c.slate200, pt: 1 },
    radius: 0.1,
  });

  s.addText(
    "For evidence leaders who need to prioritize studies with confidence, Evidence Center unifies IEP direction, Medical Intelligence, and Scientific Insights into one governed decision workflow.\n\nUnlike static dashboards, it continuously reasons over emerging signals through the Evidence Agent, stress-tests decisions through Foresight, and operationalizes execution with Cohort Builder and Variable Library.",
    {
      x: 1.05,
      y: 1.82,
      w: 7.95,
      h: 1.55,
      fontFace: font.body,
      fontSize: 14,
      color: c.slate700,
      valign: "top",
      breakLine: true,
    }
  );

  addCard(s, {
    x: 0.75,
    y: 4.0,
    w: 2.65,
    h: 1.1,
    title: "Prioritize",
    body: "Portfolio-aware study ranking",
    accent: c.blue,
  });
  addCard(s, {
    x: 3.55,
    y: 4.0,
    w: 2.65,
    h: 1.1,
    title: "Hypothesize",
    body: "Evidence-backed hypothesis framing",
    accent: c.teal,
  });
  addCard(s, {
    x: 6.35,
    y: 4.0,
    w: 2.95,
    h: 1.1,
    title: "Execute",
    body: "Cohort + variables ready for delivery",
    accent: c.cyan,
  });
  addFooter(s);
}

// Slide 4
{
  const s = contentSlide(
    "Evidence Agent: The Dot-Connecting Core",
    "A governed orchestration layer that turns fragmented evidence into action-ready recommendations."
  );

  addCard(s, {
    x: 0.55,
    y: 1.45,
    w: 2.85,
    h: 1.9,
    title: "IEP Intent",
    body: "Strategic evidence priorities\nTarget outcomes\nDecision constraints",
    accent: c.blue,
  });
  addCard(s, {
    x: 3.58,
    y: 1.45,
    w: 2.85,
    h: 1.9,
    title: "Medical Intelligence",
    body: "Competitive readouts\nPublication dynamics\nExternal signal shifts",
    accent: c.teal,
  });
  addCard(s, {
    x: 6.61,
    y: 1.45,
    w: 2.85,
    h: 1.9,
    title: "Scientific Insights",
    body: "Mechanistic evidence\nMethod validity\nEvidence quality confidence",
    accent: c.cyan,
  });

  s.addShape(pres.shapes.CHEVRON, {
    x: 4.37,
    y: 3.55,
    w: 1.22,
    h: 0.48,
    fill: { color: c.slate200 },
    line: { color: c.slate200, pt: 0 },
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 2.3,
    y: 4.12,
    w: 5.45,
    h: 0.95,
    fill: { color: "EEF2FF" },
    line: { color: "C7D2FE", pt: 1 },
    radius: 0.08,
  });
  s.addText("Evidence Agent Recommendation", {
    x: 2.55,
    y: 4.28,
    w: 4.95,
    h: 0.24,
    fontFace: font.header,
    fontSize: 14,
    bold: true,
    color: "3730A3",
    align: "center",
  });
  s.addText("Study prioritization + hypothesis options + execution path", {
    x: 2.55,
    y: 4.52,
    w: 4.95,
    h: 0.23,
    fontFace: font.body,
    fontSize: 11,
    color: c.slate700,
    align: "center",
  });

  addFooter(s);
}

// Slide 5
{
  const s = contentSlide(
    "How It Guides Decisions Across the Lifecycle",
    "Evidence Center supports prioritization, hypothesis setting, and study execution as one continuous loop."
  );

  addCard(s, {
    x: 0.55,
    y: 1.5,
    w: 2.9,
    h: 3.3,
    title: "1. Prioritize Studies",
    body:
      "Ranks opportunities by strategic fit, evidence strength, and operational feasibility.\n\nOutputs:\n• Priority stack\n• Risk-adjusted rationale\n• Evidence gap map",
    accent: c.blue,
  });

  addCard(s, {
    x: 3.58,
    y: 1.5,
    w: 2.9,
    h: 3.3,
    title: "2. Set Hypotheses",
    body:
      "Translates mixed evidence into testable, decision-relevant hypotheses.\n\nOutputs:\n• Hypothesis cards\n• Assumption register\n• Success/failure signals",
    accent: c.teal,
  });

  addCard(s, {
    x: 6.61,
    y: 1.5,
    w: 2.9,
    h: 3.3,
    title: "3. Execute Studies",
    body:
      "Operationalizes protocol intent through cohort and variable tooling.\n\nOutputs:\n• Cohort specification\n• Variable package\n• Execution checklist",
    accent: c.cyan,
  });

  addFooter(s);
}

// Slide 6
{
  const s = contentSlide(
    "Foresight Capability: Future-Proofing Decisions",
    "Foresight extends today’s decision quality by simulating what changes next."
  );

  addCard(s, {
    x: 0.6,
    y: 1.55,
    w: 4.25,
    h: 1.38,
    title: "Scenario Generation",
    body: "Builds plausible future states from pipeline, competitor, and evidence trend signals.",
    accent: c.blue,
  });

  addCard(s, {
    x: 0.6,
    y: 3.03,
    w: 4.25,
    h: 1.38,
    title: "Portfolio Stress Test",
    body: "Tests current study priorities against downside, base, and upside trajectories.",
    accent: c.teal,
  });

  addCard(s, {
    x: 5.05,
    y: 1.55,
    w: 4.25,
    h: 1.38,
    title: "Hypothesis Resilience",
    body: "Flags which hypotheses are robust vs fragile under evolving evidence conditions.",
    accent: c.cyan,
  });

  addCard(s, {
    x: 5.05,
    y: 3.03,
    w: 4.25,
    h: 1.38,
    title: "Preemptive Action Guidance",
    body: "Recommends now/next actions before evidence shocks create expensive rework.",
    accent: c.blue,
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.6,
    y: 4.6,
    w: 8.7,
    h: 0.45,
    fill: { color: c.amberBg },
    line: { color: "FCD34D", pt: 1 },
    radius: 0.06,
  });
  s.addText("Future-proofing is not prediction theater; it is decision preparedness under uncertainty.", {
    x: 0.82,
    y: 4.72,
    w: 8.25,
    h: 0.2,
    fontFace: font.body,
    fontSize: 11,
    color: c.amber,
    bold: true,
    align: "center",
  });

  addFooter(s);
}

// Slide 7
{
  const s = contentSlide(
    "Agentic Tooling: Cohort Builder + Variable Library",
    "Execution acceleration tools that translate strategy into analysis-ready assets."
  );

  addCard(s, {
    x: 0.6,
    y: 1.55,
    w: 4.2,
    h: 2.05,
    title: "Cohort Builder",
    body:
      "Designs target cohorts from protocol intent and evidence hypotheses.\n\n• Eligibility logic composition\n• Feasibility and representativeness checks\n• Iteration with clinical and data teams",
    accent: c.blue,
  });

  addCard(s, {
    x: 5.05,
    y: 1.55,
    w: 4.2,
    h: 2.05,
    title: "Variable Library",
    body:
      "Curates reusable variable definitions with scientific and governance metadata.\n\n• Semantic normalization\n• Reuse across studies\n• Traceable lineage and quality context",
    accent: c.teal,
  });

  addCard(s, {
    x: 0.6,
    y: 3.75,
    w: 8.65,
    h: 1.25,
    title: "Combined Outcome",
    body:
      "From hypothesis to analysis package faster: standardized cohorts and variables reduce setup time, improve reproducibility, and tighten execution consistency across programs.",
    accent: c.cyan,
  });

  addFooter(s);
}

// Slide 8
{
  const s = contentSlide(
    "What We Borrowed from Quality Center and Data Council",
    "Evidence Center adopts proven patterns, then extends them for scientific decisioning."
  );

  const rows = [
    ["Deck Learning", "Source", "Evidence Center Application"],
    ["Business-first storyline", "Quality + Data Council", "Leads with decision outcomes, not feature inventory"],
    ["Specialist-agent framing", "Quality deck", "Evidence Agent + Foresight + Execution tools as coordinated specialists"],
    ["Governance envelope", "Quality deck", "Deterministic controls around probabilistic synthesis"],
    ["Measurable value scorecard", "Data Council style", "Cycle time, hypothesis quality, execution reliability KPIs"],
    ["Wave-based rollout", "Both", "90-day sequence: connect, prove, scale"],
  ];

  s.addTable(rows, {
    x: 0.55,
    y: 1.5,
    w: 8.95,
    h: 3.9,
    colW: [2.45, 2.15, 4.35],
    rowH: 0.62,
    border: { pt: 1, color: c.slate200 },
    fontFace: font.body,
    fontSize: 11,
    color: c.slate700,
    fill: c.white,
    valign: "middle",
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.55,
    y: 4.85,
    w: 8.95,
    h: 0.42,
    fill: { color: c.sky },
    line: { color: c.slate200, pt: 1 },
    radius: 0.05,
  });
  s.addText("Positioning shift: from monitoring and coordination to evidence-native strategy + execution guidance.", {
    x: 0.8,
    y: 4.96,
    w: 8.45,
    h: 0.2,
    fontFace: font.body,
    fontSize: 10,
    color: c.blue,
    bold: true,
    align: "center",
  });

  addFooter(s);
}

// Slide 9
{
  const s = contentSlide(
    "Governance and Trust by Design",
    "Evidence decisions remain explainable, auditable, and bounded by policy."
  );

  const headers = ["Stage", "Deterministic Guardrail", "Agentic Contribution", "Audit Artifact"];
  const data = [
    ["Ingest", "Schema + source validation", "Signal normalization", "Input conformance log"],
    ["Synthesize", "Policy and role constraints", "Cross-domain evidence reasoning", "Reasoning trace + references"],
    ["Recommend", "Risk and confidence thresholds", "Priority + hypothesis options", "Decision packet"],
    ["Execute", "Approval and entitlement checks", "Cohort/variable assembly", "Execution event + lineage"],
  ];

  s.addTable([headers, ...data], {
    x: 0.55,
    y: 1.55,
    w: 8.95,
    h: 3.25,
    colW: [1.4, 2.5, 2.4, 2.65],
    rowH: 0.64,
    border: { pt: 1, color: c.slate200 },
    fontFace: font.body,
    fontSize: 10,
    color: c.slate700,
    fill: c.white,
  });

  addCard(s, {
    x: 0.55,
    y: 4.92,
    w: 8.95,
    h: 0.45,
    title: "Principle",
    body: "Deterministic governance around probabilistic insight.",
    accent: c.blue,
  });

  addFooter(s);
}

// Slide 10
{
  const s = contentSlide(
    "Value Scorecard",
    "Measure operating proof across prioritization quality, hypothesis strength, and execution throughput."
  );

  const rows = [
    ["Metric", "Baseline", "90-Day Target", "Value Driver", "Owner"],
    ["Study prioritization cycle time", "TBD", "-30%", "Faster decision loops", "Evidence Lead"],
    ["Hypothesis refinement iterations", "TBD", "-25%", "Higher first-pass quality", "Med Intel"],
    ["Time to cohort-ready specification", "TBD", "-35%", "Execution acceleration", "Clinical Ops"],
    ["Variable reuse rate", "TBD", "+40%", "Standardization and consistency", "Data Science"],
    ["Late-study redesign events", "TBD", "-20%", "Foresight resilience", "Program Lead"],
  ];

  s.addTable(rows, {
    x: 0.55,
    y: 1.5,
    w: 8.95,
    h: 3.85,
    colW: [2.45, 1.2, 1.45, 2.25, 1.6],
    rowH: 0.62,
    border: { pt: 1, color: c.slate200 },
    fontFace: font.body,
    fontSize: 10,
    color: c.slate700,
    fill: c.white,
  });

  addFooter(s);
}

// Slide 11
{
  const s = contentSlide(
    "90-Day Rollout",
    "Connect signals, prove decision quality, and scale agentic execution tooling."
  );

  addCard(s, {
    x: 0.6,
    y: 1.7,
    w: 2.75,
    h: 2.55,
    title: "Wave 1\nConnect",
    body:
      "• Link IEP + Medical Intelligence + Scientific Insights\n• Deploy Evidence Agent baseline synthesis\n• Establish governance telemetry",
    accent: c.blue,
  });

  addCard(s, {
    x: 3.63,
    y: 1.7,
    w: 2.75,
    h: 2.55,
    title: "Wave 2\nProve",
    body:
      "• Activate Foresight scenarios\n• Track prioritization and hypothesis KPIs\n• Validate recommendation quality with domain experts",
    accent: c.teal,
  });

  addCard(s, {
    x: 6.66,
    y: 1.7,
    w: 2.75,
    h: 2.55,
    title: "Wave 3\nScale",
    body:
      "• Expand Cohort Builder and Variable Library coverage\n• Operationalize reuse patterns\n• Governance-ready runbook for enterprise rollout",
    accent: c.cyan,
  });

  s.addText("Exit criteria: measurable KPI movement, reviewer confidence, and stable governed operations.", {
    x: 0.62,
    y: 4.55,
    w: 8.8,
    h: 0.26,
    fontFace: font.body,
    fontSize: 11,
    color: c.slate700,
    italic: true,
    align: "center",
  });

  addFooter(s);
}

// Slide 12
{
  const s = contentSlide(
    "Decision Ask",
    "Approve the Evidence Center positioning and rollout plan."
  );

  addCard(s, {
    x: 0.85,
    y: 1.55,
    w: 8.3,
    h: 2.05,
    title: "What we are asking leadership to approve",
    body:
      "1) Position Evidence Center as the decision layer connecting IEP, Medical Intelligence, and Scientific Insights.\n\n2) Prioritize Foresight + Cohort Builder + Variable Library as the core execution differentiators.\n\n3) Commit to the 90-day KPI-backed rollout and governance cadence.",
    accent: c.blue,
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.75,
    y: 4.0,
    w: 6.1,
    h: 0.95,
    fill: { color: c.navy },
    line: { color: c.navy, pt: 0 },
    radius: 0.1,
  });
  s.addText("Evidence Center turns evidence from a reporting artifact into a portfolio steering capability.", {
    x: 2.05,
    y: 4.25,
    w: 5.5,
    h: 0.42,
    fontFace: font.header,
    fontSize: 15,
    bold: true,
    color: c.white,
    align: "center",
    valign: "mid",
  });

  addFooter(s, "Helix OS Evidence Center | Positioning Approval Deck");
}

pres.writeFile({ fileName: "artifacts/evidence-center-overview-positioning-deck.pptx" })
  .then(() => {
    console.log("Created artifacts/evidence-center-overview-positioning-deck.pptx");
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
