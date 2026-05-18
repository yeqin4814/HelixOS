#!/usr/bin/env node

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16X9".replace("X", "x");
pres.author = "GitHub Copilot";
pres.company = "Helix OS";
pres.subject = "Helix OS multi-agent executive update";
pres.title = "Helix OS Multi-Agent Executive Update";
pres.lang = "en-US";
pres.theme = {
  headFontFace: "Aptos Display",
  bodyFontFace: "Aptos",
  lang: "en-US"
};

const colors = {
  bg: "08111F",
  panel: "0F172A",
  white: "FFFFFF",
  ink: "E2E8F0",
  muted: "94A3B8",
  text: "0F172A",
  border: "D7E0EA",
  soft: "F8FAFC",
  accent: "38BDF8",
  dataops: "22D3EE",
  governance: "FB7185",
  analytics: "34D399",
  orchestration: "A78BFA",
  roadmap: "F97316",
  caution: "FBBF24"
};

const lanes = [
  ["DataOps", "Quality Agent, Search Agent", colors.dataops],
  ["Governance", "Policy Agent, Access Agent, KPI Agent", colors.governance],
  ["Analytics", "Insights, Evidence, Marketplace, Registry", colors.analytics],
  ["Orchestration", "Semantic Agent, Orchestrator Agent", colors.orchestration]
];

const dataOpsNext = [
  ["Pipeline Agent", "Automation, ETL self-healing, reruns, repair"],
  ["Infra Agent", "Performance tuning, efficiency, workload balancing"],
  ["Standard Agent", "Normalization, mapping, contract validation"]
];

function addTitleSlide(title, subtitle, footer) {
  const slide = pres.addSlide();
  slide.background = { color: colors.bg };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.14, h: 7.5,
    fill: { color: colors.accent },
    line: { color: colors.accent, transparency: 100 }
  });
  slide.addText(title, {
    x: 0.5, y: 1.2, w: 8.6, h: 0.8,
    fontFace: "Aptos Display", fontSize: 28, bold: true, color: colors.white, margin: 0
  });
  slide.addText(subtitle, {
    x: 0.5, y: 2.2, w: 9.8, h: 1.0,
    fontFace: "Aptos", fontSize: 15, color: colors.ink, margin: 0
  });
  slide.addText(footer, {
    x: 0.5, y: 6.7, w: 6.0, h: 0.2,
    fontFace: "Aptos", fontSize: 10, color: colors.muted, margin: 0
  });
  return slide;
}

function addHeader(slide, title, kicker) {
  slide.background = { color: colors.white };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.33, h: 0.72,
    fill: { color: colors.panel },
    line: { color: colors.panel, transparency: 100 }
  });
  slide.addText(title, {
    x: 0.45, y: 0.12, w: 7.5, h: 0.3,
    fontFace: "Aptos Display", fontSize: 23, bold: true, color: colors.white, margin: 0
  });
  slide.addText(kicker, {
    x: 8.7, y: 0.16, w: 3.9, h: 0.2,
    fontFace: "Aptos", fontSize: 8.5, color: colors.muted, align: "right", margin: 0
  });
}

function addCallout(slide, x, y, w, h, title, body, accent) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    rectRadius: 0.08,
    fill: { color: colors.soft },
    line: { color: colors.border, pt: 1 }
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h: 0.12,
    fill: { color: accent },
    line: { color: accent, transparency: 100 }
  });
  slide.addText(title, {
    x: x + 0.18, y: y + 0.18, w: w - 0.36, h: 0.25,
    fontFace: "Aptos Display", fontSize: 14, bold: true, color: colors.text, margin: 0
  });
  slide.addText(body, {
    x: x + 0.18, y: y + 0.52, w: w - 0.36, h: h - 0.66,
    fontFace: "Aptos", fontSize: 10, color: colors.muted, margin: 0.02, fit: "shrink"
  });
}

function addMetric(slide, x, y, w, value, label, accent) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h: 1.15,
    rectRadius: 0.08,
    fill: { color: colors.soft },
    line: { color: colors.border, pt: 1 }
  });
  slide.addText(value, {
    x: x + 0.18, y: y + 0.14, w: w - 0.36, h: 0.3,
    fontFace: "Aptos Display", fontSize: 22, bold: true, color: accent, margin: 0
  });
  slide.addText(label, {
    x: x + 0.18, y: y + 0.58, w: w - 0.36, h: 0.2,
    fontFace: "Aptos", fontSize: 9.5, bold: true, color: colors.text, margin: 0
  });
}

function addBullets(slide, title, bullets, x, y, w, h) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    rectRadius: 0.08,
    fill: { color: colors.soft },
    line: { color: colors.border, pt: 1 }
  });
  slide.addText(title, {
    x: x + 0.18, y: y + 0.15, w: w - 0.36, h: 0.22,
    fontFace: "Aptos Display", fontSize: 13, bold: true, color: colors.text, margin: 0
  });
  const runs = [];
  bullets.forEach((bullet) => {
    runs.push({ text: bullet, options: { bullet: { indent: 12 }, breakLine: true } });
  });
  slide.addText(runs, {
    x: x + 0.16, y: y + 0.48, w: w - 0.32, h: h - 0.62,
    fontFace: "Aptos", fontSize: 10, color: colors.text, paraSpaceAfterPt: 6, margin: 0.02
  });
}

addTitleSlide(
  "Helix OS Multi-Agent Executive Update",
  "A concise view of where the platform stands today, what is already structurally in place, and the next execution steps to turn roadmap personas into trustworthy runtime capabilities.",
  "May 2026"
);

{
  const slide = pres.addSlide();
  addHeader(slide, "Where We Are", "current platform position");
  addMetric(slide, 0.5, 1.0, 2.4, "11", "Runtime agents", colors.analytics);
  addMetric(slide, 3.1, 1.0, 2.4, "4", "Primary lanes", colors.orchestration);
  addMetric(slide, 5.7, 1.0, 2.4, "6", "Governance personas", colors.governance);
  addMetric(slide, 8.3, 1.0, 2.4, "3", "DataOps gaps", colors.dataops);
  addMetric(slide, 10.9, 1.0, 1.9, "High", "Trust gap", colors.roadmap);

  addBullets(slide, "Summary", [
    "Helix OS now has a stable four-lane model: DataOps, Governance, Analytics, and Orchestration.",
    "The platform shape is real; the main gap is runtime truthfulness in governance and fleet surfaces.",
    "The immediate execution plan is intentionally narrow: harden governance-runtime semantics before expanding the fleet."
  ], 0.5, 2.55, 12.3, 2.1);

  addCallout(slide, 0.5, 5.0, 4.0, 1.2, "What is already decided", "Semantic Agent and team-agent belong in Orchestration. Team should be presented as Orchestrator Agent at the display layer.", colors.orchestration);
  addCallout(slide, 4.7, 5.0, 4.0, 1.2, "What remains incomplete", "DataOps is still missing Pipeline, Infra, and Standard as runtime families.", colors.dataops);
  addCallout(slide, 8.9, 5.0, 3.9, 1.2, "Why act now", "Fleet Overwatch should stop presenting fabricated health and random runtime state as truth.", colors.roadmap);
}

{
  const slide = pres.addSlide();
  addHeader(slide, "Current Platform Shape", "four-lane operating model");
  const xPositions = [0.45, 3.55, 6.65, 9.75];
  lanes.forEach(([title, body, accent], index) => {
    addCallout(slide, xPositions[index], 1.0, 2.7, 4.7, title, body, accent);
  });
  addBullets(slide, "Interpretation", [
    "This model is now the default frame for architecture diagrams, Fleet Overwatch grouping, readiness dashboards, and planning.",
    "Agents can span concerns, but each one has a primary lane for ownership and operator comprehension.",
    "The current structure is strong enough to support execution without inventing more top-level agent roots."
  ], 0.45, 5.95, 12.0, 1.2);
}

{
  const slide = pres.addSlide();
  addHeader(slide, "What We Are Planning Now", "governance runtime hardening");
  addBullets(slide, "Primary objective", [
    "Convert mocked governance personas into runtime-backed specialists or typed governance monitors.",
    "Preserve lane ownership so governance screens do not flatten DataOps, Analytics, and Orchestration into a generic governance bucket.",
    "Make Fleet Overwatch an honest operator surface with implemented, initializing, stubbed, and roadmap semantics."
  ], 0.5, 1.0, 5.3, 2.2);

  addBullets(slide, "Execution steps", [
    "Add typed runtime metadata and readiness contracts.",
    "Implement directly mappable personas as runtime specialists.",
    "Implement composite governance monitors where a persona is really a monitor facade.",
    "Replace UI mock state with typed read models.",
    "Ship lane-aware Fleet Overwatch semantics."
  ], 6.0, 1.0, 6.8, 2.6);

  addCallout(slide, 0.5, 3.55, 4.0, 2.05, "Leadership point", "This is not a broad rewrite. It is a trust and runtime-semantics hardening pass that makes the existing platform believable and operable.", colors.governance);
  addCallout(slide, 4.7, 3.55, 4.0, 2.05, "Architectural rule", "Do not create duplicate top-level agents when an existing family already owns the concern.", colors.accent);
  addCallout(slide, 8.9, 3.55, 3.9, 2.05, "Success condition", "Operators can tell what is real, what is initializing, and what is still only roadmap without reading code.", colors.roadmap);
}

{
  const slide = pres.addSlide();
  addHeader(slide, "Persona Conversion Logic", "runtime form, not just product copy");
  addBullets(slide, "Becomes runtime specialists", [
    "Privacy Sentinel: Policy + Access specialist.",
    "Quality Shepherd: Quality remediation specialist.",
    "Clinical Integrity Audit: Evidence + Quality integrity specialist or monitor."
  ], 0.5, 1.0, 4.0, 2.1);
  addBullets(slide, "Becomes governance monitors", [
    "Commercial Spend Guard: composite monitor over Policy and KPI.",
    "HIPAA PII Redaction: composite monitor over Policy and Access."
  ], 4.75, 1.0, 4.0, 2.1);
  addBullets(slide, "Remains product shell", [
    "Protocol Governance Shell is a workspace composition over Policy, Evidence, and Orchestrator.",
    "It is not a new fleet root and should not be represented as one."
  ], 9.0, 1.0, 3.8, 2.1);
  addCallout(slide, 0.5, 3.55, 12.3, 1.55, "Strategic implication", "Most roadmap personas do not justify new top-level platform agents. They should be implemented by deepening existing families and surfacing them more honestly.", colors.accent);
}

{
  const slide = pres.addSlide();
  addHeader(slide, "What Comes Next After Governance", "DataOps expansion");
  addBullets(slide, "Why DataOps is the next move", [
    "Governance and Analytics now have a clear runtime and roadmap story.",
    "DataOps is still structurally incomplete without explicit automation, infra, and standardization families.",
    "Closing that gap makes the four-lane model complete instead of theoretical."
  ], 0.5, 1.0, 4.1, 2.2);

  addCallout(slide, 4.9, 1.0, 2.45, 2.4, dataOpsNext[0][0], dataOpsNext[0][1], colors.dataops);
  addCallout(slide, 7.55, 1.0, 2.45, 2.4, dataOpsNext[1][0], dataOpsNext[1][1], colors.dataops);
  addCallout(slide, 10.2, 1.0, 2.45, 2.4, dataOpsNext[2][0], dataOpsNext[2][1], colors.dataops);

  addBullets(slide, "Recommended order", [
    "1. Finish governance runtime hardening.",
    "2. Create dedicated DataOps runtime-agent plan for Pipeline, Infra, and Standard.",
    "3. Roll the four-lane semantics consistently into operator and readiness surfaces."
  ], 0.5, 4.0, 12.15, 1.7);
}

{
  const slide = pres.addSlide();
  addHeader(slide, "Executive Takeaway", "bottom line");
  addBullets(slide, "What leadership should know", [
    "Helix OS already has a coherent multi-agent platform shape; the issue is not lack of structure but lack of truthful runtime surfacing in some governance experiences.",
    "The current plan is the right size: it makes the platform believable first, then expands the missing DataOps families.",
    "The four-lane taxonomy now provides a durable decision frame for product language, topology diagrams, and execution planning."
  ], 0.7, 1.15, 12.0, 2.5);
  addCallout(slide, 0.7, 4.1, 3.8, 1.5, "Decision made", "Use DataOps, Governance, Analytics, and Orchestration as the default classification everywhere.", colors.orchestration);
  addCallout(slide, 4.75, 4.1, 3.8, 1.5, "Immediate plan", "Execute governance-runtime hardening and stop presenting mock telemetry as live truth.", colors.governance);
  addCallout(slide, 8.8, 4.1, 3.8, 1.5, "Next plan", "Stand up the DataOps runtime roadmap for Pipeline, Infra, and Standard.", colors.dataops);
}

pres.writeFile({ fileName: "artifacts/helix-os-multiagent-executive-update.pptx" });