#!/usr/bin/env node

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16X9".replace("X", "x");
pres.author = "GitHub Copilot";
pres.company = "Helix OS";
pres.subject = "Helix OS multi-agent status and roadmap";
pres.title = "Helix OS Multi-Agent Status and Plan";
pres.lang = "en-US";
pres.theme = {
  headFontFace: "Aptos Display",
  bodyFontFace: "Aptos",
  lang: "en-US"
};

const colors = {
  bg: "07111F",
  panel: "0F172A",
  ink: "E2E8F0",
  muted: "94A3B8",
  white: "FFFFFF",
  accent: "38BDF8",
  dataops: "22D3EE",
  governance: "FB7185",
  analytics: "34D399",
  orchestration: "A78BFA",
  roadmap: "F97316",
  line: "1E293B",
  surface: "E2E8F0",
  surfaceInk: "0F172A",
  caution: "FBBF24"
};

const laneColors = {
  DataOps: colors.dataops,
  Governance: colors.governance,
  Analytics: colors.analytics,
  Orchestration: colors.orchestration
};

const currentLanes = [
  {
    title: "DataOps",
    agents: [
      ["Quality Agent", "Operational quality, anomaly detection, and reliability"],
      ["Search Agent", "Discovery, federation, and data finding infrastructure"]
    ]
  },
  {
    title: "Governance",
    agents: [
      ["Policy Agent", "Lifecycle, compliance monitoring, and enforcement"],
      ["Access Agent", "Identity and asset access governance"],
      ["KPI Agent", "Governance metrics, trend monitoring, and alerts"]
    ]
  },
  {
    title: "Analytics",
    agents: [
      ["Insights Agent", "Analytical concierge and simulation"],
      ["Evidence Agent", "RWE, causal inference, and reporting"],
      ["Marketplace Agent", "Procurement and fit-for-purpose scoring"],
      ["Registry Agent", "Model search, comparison, and benchmarking"]
    ]
  },
  {
    title: "Orchestration",
    agents: [
      ["Semantic Agent", "Shared semantic substrate, memory, ontology, and routing"],
      ["Orchestrator Agent", "Display name for team-agent; owns decomposition and synthesis"]
    ]
  }
];

const roadmapLanes = [
  {
    title: "DataOps",
    items: [
      ["Pipeline Agent", "Pipeline automation, ETL self-healing, reruns, repair"],
      ["Infra Agent", "Performance tuning, spend optimization, workload balancing"],
      ["Standard Agent", "Schema normalization, mapping, contract validation"]
    ]
  },
  {
    title: "Governance",
    items: [
      ["Privacy Sentinel", "Policy plus Access privacy specialist"],
      ["Commercial Spend Guard", "Composite monitor over Policy and KPI"],
      ["HIPAA PII Redaction", "Composite enforcement monitor over Policy and Access"],
      ["Protocol Governance Shell", "Workspace composed over Policy, Evidence, and Orchestrator"]
    ]
  },
  {
    title: "Analytics",
    items: [
      ["Clinical Integrity Audit", "Evidence plus Quality integrity specialist"]
    ]
  },
  {
    title: "Orchestration",
    items: [
      ["Quality Shepherd", "Quality remediation specialist surfaced in governance UX"]
    ]
  }
];

const governanceTasks = [
  ["1", "Typed runtime metadata", "Add readiness, telemetry, origin, and lane metadata to Fleet APIs."],
  ["2", "Runtime specialists", "Implement Privacy Sentinel, Quality Shepherd, and Clinical Integrity Audit without new platform roots."],
  ["3", "Composite monitors", "Back Commercial Spend Guard and HIPAA PII Redaction with typed monitor payloads."],
  ["4", "UI read models", "Replace mock arrays and random telemetry in Governance Center surfaces."],
  ["5", "Honest Fleet Overwatch", "Ship lane-aware operator views with implemented, initializing, stubbed, and roadmap states."]
];

function addTitle(slide, title, subtitle) {
  slide.background = { color: colors.bg };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.12, h: 7.5,
    line: { color: colors.accent, transparency: 100 },
    fill: { color: colors.accent }
  });
  slide.addText(title, {
    x: 0.45, y: 1.15, w: 8.5, h: 0.85,
    fontFace: "Aptos Display", fontSize: 24, bold: true, color: colors.white,
    margin: 0
  });
  slide.addText(subtitle, {
    x: 0.45, y: 2.12, w: 8.6, h: 1.2,
    fontFace: "Aptos", fontSize: 14, color: colors.muted,
    breakLine: false, margin: 0
  });
}

function addHeader(slide, title, kicker) {
  slide.background = { color: colors.white };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.33, h: 0.7,
    line: { color: colors.panel, transparency: 100 },
    fill: { color: colors.panel }
  });
  slide.addText(title, {
    x: 0.45, y: 0.12, w: 8.8, h: 0.3,
    fontFace: "Aptos Display", fontSize: 24, bold: true, color: colors.white,
    margin: 0
  });
  slide.addText(kicker, {
    x: 9.4, y: 0.16, w: 3.3, h: 0.22,
    fontFace: "Aptos", fontSize: 8.5, color: colors.muted, align: "right",
    margin: 0
  });
}

function addMetric(slide, x, y, w, value, label, note, accent) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h: 1.32,
    rectRadius: 0.08,
    line: { color: "D7E0EA", pt: 1 },
    fill: { color: "F8FAFC" }
  });
  slide.addText(value, {
    x: x + 0.18, y: y + 0.16, w: w - 0.36, h: 0.34,
    fontFace: "Aptos Display", fontSize: 22, bold: true, color: accent, margin: 0
  });
  slide.addText(label, {
    x: x + 0.18, y: y + 0.58, w: w - 0.36, h: 0.18,
    fontFace: "Aptos", fontSize: 9.5, bold: true, color: colors.surfaceInk, margin: 0
  });
  slide.addText(note, {
    x: x + 0.18, y: y + 0.82, w: w - 0.36, h: 0.28,
    fontFace: "Aptos", fontSize: 8.5, color: colors.muted, margin: 0
  });
}

function addBulletList(slide, title, bullets, x, y, w, h) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    rectRadius: 0.06,
    line: { color: "D7E0EA", pt: 1 },
    fill: { color: "F8FAFC" }
  });
  slide.addText(title, {
    x: x + 0.18, y: y + 0.14, w: w - 0.36, h: 0.22,
    fontFace: "Aptos Display", fontSize: 13, bold: true, color: colors.surfaceInk, margin: 0
  });
  const runs = [];
  bullets.forEach((bullet) => {
    runs.push({ text: bullet, options: { bullet: { indent: 12 }, breakLine: true } });
  });
  slide.addText(runs, {
    x: x + 0.16, y: y + 0.48, w: w - 0.32, h: h - 0.58,
    fontFace: "Aptos", fontSize: 9.5, color: colors.surfaceInk,
    paraSpaceAfterPt: 6, breakLine: false, margin: 0.02
  });
}

function addLaneColumn(slide, lane, x, y, w, h, mode) {
  const accent = laneColors[lane.title];
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    rectRadius: 0.08,
    line: { color: accent, pt: 1.2 },
    fill: { color: "F8FAFC" }
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h: 0.34,
    line: { color: accent, transparency: 100 },
    fill: { color: accent }
  });
  slide.addText(lane.title, {
    x: x + 0.14, y: y + 0.08, w: w - 0.28, h: 0.16,
    fontFace: "Aptos", fontSize: 10, bold: true, color: colors.bg, align: "center", margin: 0
  });

  const items = mode === "current" ? lane.agents : lane.items;
  let itemY = y + 0.48;
  items.forEach(([name, desc]) => {
    const cardH = mode === "current" ? 0.78 : 0.66;
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.12, y: itemY, w: w - 0.24, h: cardH,
      rectRadius: 0.04,
      line: { color: mode === "current" ? accent : colors.roadmap, pt: 1 },
      fill: { color: mode === "current" ? "FFFFFF" : "FFF7ED" }
    });
    slide.addText(name, {
      x: x + 0.22, y: itemY + 0.08, w: w - 0.44, h: 0.16,
      fontFace: "Aptos", fontSize: 9.5, bold: true,
      color: colors.surfaceInk, margin: 0
    });
    slide.addText(desc, {
      x: x + 0.22, y: itemY + 0.28, w: w - 0.44, h: cardH - 0.34,
      fontFace: "Aptos", fontSize: 7.6, color: colors.muted,
      margin: 0, fit: "shrink"
    });
    itemY += cardH + 0.12;
  });
}

function addTable(slide, rows, x, y, w, h, colW) {
  const tableRows = [
    [
      { text: "Step", options: { bold: true, color: colors.white, fill: { color: colors.panel } } },
      { text: "Workstream", options: { bold: true, color: colors.white, fill: { color: colors.panel } } },
      { text: "Outcome", options: { bold: true, color: colors.white, fill: { color: colors.panel } } }
    ]
  ];
  rows.forEach((row, index) => {
    const fill = index % 2 === 0 ? "F8FAFC" : "FFFFFF";
    tableRows.push([
      { text: row[0], options: { fill: { color: fill }, bold: true } },
      { text: row[1], options: { fill: { color: fill }, bold: true } },
      { text: row[2], options: { fill: { color: fill } } }
    ]);
  });
  slide.addTable(tableRows, {
    x, y, w, h,
    colW,
    fontFace: "Aptos",
    fontSize: 9,
    border: { pt: 1, color: "D7E0EA" },
    margin: 0.04,
    rowH: 0.55
  });
}

// Slide 1
{
  const slide = pres.addSlide();
  addTitle(
    slide,
    "Helix OS Multi-Agent Status and Plan",
    "Current state, category model, governance-runtime execution plan, and next-stage DataOps expansion for the Helix OS multi-agent platform."
  );
  slide.addText("May 2026", {
    x: 0.45, y: 3.3, w: 2.2, h: 0.22,
    fontFace: "Aptos", fontSize: 10, bold: true, color: colors.accent, margin: 0
  });
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.45, y: 4.1, w: 12.2, h: 1.7,
    rectRadius: 0.08,
    line: { color: colors.line, pt: 1 },
    fill: { color: colors.panel }
  });
  slide.addText([
    { text: "Current position", options: { bold: true, color: colors.white, breakLine: true } },
    { text: "11 registry-backed platform agents are now classified into 4 lanes: DataOps, Governance, Analytics, and Orchestration.", options: { color: colors.ink, breakLine: true } },
    { text: "Current planning focus", options: { bold: true, color: colors.white, breakLine: true } },
    { text: "Governance runtime hardening turns mocked governance personas into runtime-backed specialists and monitors without corrupting fleet topology.", options: { color: colors.ink } }
  ], {
    x: 0.72, y: 4.38, w: 11.6, h: 1.1,
    fontFace: "Aptos", fontSize: 13, margin: 0.02
  });
}

// Slide 2
{
  const slide = pres.addSlide();
  addHeader(slide, "Executive Snapshot", "where we are now");
  addMetric(slide, 0.5, 1.0, 2.45, "11", "Runtime agents", "Registry-backed top-level agents in platform-agents.ts.", colors.analytics);
  addMetric(slide, 3.15, 1.0, 2.45, "4", "Primary lanes", "DataOps, Governance, Analytics, Orchestration.", colors.orchestration);
  addMetric(slide, 5.8, 1.0, 2.45, "6", "Governance personas", "Currently mocked in UI and mapped into real runtime forms.", colors.governance);
  addMetric(slide, 8.45, 1.0, 2.45, "3", "DataOps gaps", "Pipeline, Infra, and Standard remain roadmap additions.", colors.dataops);
  addMetric(slide, 11.1, 1.0, 1.75, "High", "Trust gap", "Fleet telemetry is still synthesized in UI code.", colors.roadmap);

  addBulletList(slide, "What is true today", [
    "The category model is settled: DataOps, Governance, Analytics, and Orchestration.",
    "Fleet Overwatch and Governance Center still overstate runtime truth in parts of the UI.",
    "Governance personas already have a concrete ownership model instead of being free-floating concepts."
  ], 0.5, 2.65, 6.0, 2.0);

  addBulletList(slide, "What the plan is designed to fix", [
    "Replace mock labels and random telemetry with typed runtime metadata and read models.",
    "Implement runtime specialists where personas map cleanly to existing families.",
    "Implement composite monitors where personas are really governance monitor facades.",
    "Preserve lane ownership even when a governance screen surfaces cross-domain specialists."
  ], 6.75, 2.65, 6.1, 2.4);

  addBulletList(slide, "Execution sequence", [
    "First: governance runtime hardening.",
    "Next: DataOps expansion for pipeline, infra, and standardization.",
    "Then: lane-aware Fleet Overwatch as the honest operator surface."
  ], 0.5, 5.0, 12.35, 1.45);
}

// Slide 3
{
  const slide = pres.addSlide();
  addHeader(slide, "Current Platform Topology", "registry-backed current state");
  const xPositions = [0.4, 3.65, 6.9, 10.15];
  currentLanes.forEach((lane, index) => addLaneColumn(slide, lane, xPositions[index], 1.0, 2.8, 5.9, "current"));
}

// Slide 4
{
  const slide = pres.addSlide();
  addHeader(slide, "Roadmap Overlay", "planned additions and unresolved gaps");
  const xPositions = [0.4, 3.65, 6.9, 10.15];
  roadmapLanes.forEach((lane, index) => addLaneColumn(slide, lane, xPositions[index], 1.0, 2.8, 5.9, "roadmap"));
}

// Slide 5
{
  const slide = pres.addSlide();
  addHeader(slide, "Governance Runtime Hardening", "plan 13-01");
  addBulletList(slide, "Problem statement", [
    "Governance Center includes roadmap personas that are not yet backed by runtime contracts.",
    "Fleet Overwatch reports fabricated health and status instead of truthful readiness semantics.",
    "Governance UX currently flattens cross-lane ownership into generic governance labels."
  ], 0.5, 1.0, 4.0, 2.1);

  addBulletList(slide, "Design rule", [
    "No duplicate top-level platform agents when an existing family already owns the concern.",
    "Specialists stay within owning families; composite monitors stay monitors, not fake roots.",
    "Semantic and team-agent remain Orchestration even when surfaced by governance flows."
  ], 0.5, 3.35, 4.0, 2.1);

  addTable(slide, governanceTasks, 4.75, 1.0, 8.05, 4.65, [0.65, 2.3, 5.1]);
}

// Slide 6
{
  const slide = pres.addSlide();
  addHeader(slide, "Persona Mapping to Runtime", "what becomes what");
  const rows = [
    ["Privacy Sentinel", "Runtime specialist", "Policy + Access"],
    ["Quality Shepherd", "Runtime specialist", "Quality / DataOps"],
    ["Commercial Spend Guard", "Composite monitor", "Policy + KPI / Governance"],
    ["HIPAA PII Redaction", "Composite monitor", "Policy + Access / Governance"],
    ["Clinical Integrity Audit", "Runtime specialist or monitor", "Evidence + Quality / Analytics"],
    ["Protocol Governance Shell", "Workspace composition", "Policy + Evidence + Orchestrator"]
  ];
  const tableRows = [[
    { text: "Persona", options: { bold: true, color: colors.white, fill: { color: colors.panel } } },
    { text: "Runtime form", options: { bold: true, color: colors.white, fill: { color: colors.panel } } },
    { text: "Owning lane / family", options: { bold: true, color: colors.white, fill: { color: colors.panel } } }
  ]];
  rows.forEach((row, index) => {
    const fill = index % 2 === 0 ? "F8FAFC" : "FFFFFF";
    tableRows.push([
      { text: row[0], options: { fill: { color: fill }, bold: true } },
      { text: row[1], options: { fill: { color: fill } } },
      { text: row[2], options: { fill: { color: fill } } }
    ]);
  });
  slide.addTable(tableRows, {
    x: 0.5, y: 1.0, w: 12.3, h: 3.8,
    colW: [2.7, 2.6, 7.0],
    fontFace: "Aptos",
    fontSize: 9.2,
    border: { pt: 1, color: "D7E0EA" },
    margin: 0.04,
    rowH: 0.52
  });
  addBulletList(slide, "Interpretation", [
    "Only three personas want to become direct runtime specialists.",
    "Two personas are better implemented as governance monitors backed by typed actions.",
    "The protocol governance shell is a product composition, not a new fleet root."
  ], 0.5, 5.15, 12.3, 1.25);
}

// Slide 7
{
  const slide = pres.addSlide();
  addHeader(slide, "Next Expansion After 13-01", "DataOps runtime families");
  addBulletList(slide, "Why DataOps is next", [
    "The platform now has clear Governance and Analytics planning, but operational DataOps coverage is still incomplete.",
    "Quality and Search cover reliability and discovery, not pipeline automation, infra tuning, or standardization.",
    "The three missing DataOps families close the category model instead of leaving the lane as a partial shell."
  ], 0.5, 1.0, 4.1, 2.3);

  const cards = [
    { x: 4.95, title: "Pipeline Agent", body: "Automates ingestion, ETL recovery, retries, dependency-aware reruns, and pipeline self-healing.", color: colors.dataops },
    { x: 7.68, title: "Infra Agent", body: "Owns warehouse tuning, operational efficiency, workload balancing, and spend optimization.", color: colors.dataops },
    { x: 10.41, title: "Standard Agent", body: "Owns schema normalization, semantic mapping, contract validation, and standards conformance.", color: colors.dataops }
  ];
  cards.forEach((card) => {
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: card.x, y: 1.0, w: 2.4, h: 3.1,
      rectRadius: 0.08,
      line: { color: card.color, pt: 1.2 },
      fill: { color: "F8FAFC" }
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x: card.x, y: 1.0, w: 2.4, h: 0.32,
      line: { color: card.color, transparency: 100 },
      fill: { color: card.color }
    });
    slide.addText(card.title, {
      x: card.x + 0.14, y: 1.48, w: 2.12, h: 0.32,
      fontFace: "Aptos Display", fontSize: 14, bold: true, color: colors.surfaceInk, align: "center", margin: 0
    });
    slide.addText(card.body, {
      x: card.x + 0.16, y: 2.0, w: 2.08, h: 0.88,
      fontFace: "Aptos", fontSize: 8.8, color: colors.muted, align: "center", margin: 0.02, fit: "shrink"
    });
  });

  addBulletList(slide, "Likely implementation pattern", [
    "Pipeline: new DataOps root or a Quality-adjacent orchestrator.",
    "Infra: new DataOps root with KPI hooks for control-plane metrics.",
    "Standard: DataOps runtime family with strong Semantic dependency for mapping and ontology work."
  ], 0.5, 4.0, 12.3, 1.7);
}

// Slide 8
{
  const slide = pres.addSlide();
  addHeader(slide, "Recommended Sequence", "what we should do next");
  addMetric(slide, 0.6, 1.0, 3.85, "1", "Finish governance runtime hardening", "Make Fleet Overwatch honest and remove governance mock seams.", colors.governance);
  addMetric(slide, 4.75, 1.0, 3.85, "2", "Plan DataOps runtime families", "Formalize Pipeline, Infra, and Standard as the next phase.", colors.dataops);
  addMetric(slide, 8.9, 1.0, 3.85, "3", "Roll out lane-aware operator UX", "Use the four-lane model consistently in fleet and readiness surfaces.", colors.orchestration);
  addBulletList(slide, "Leadership takeaway", [
    "Helix OS already has a credible multi-agent runtime shape; the gap is not ideas, it is runtime truthfulness and lane completeness.",
    "The current plan is narrow on purpose: fix governance runtime truth first, then expand DataOps rather than spawning more top-level concepts.",
    "The four-lane taxonomy now gives the platform a stable frame for roadmap decisions, topology diagrams, and operator surfaces."
  ], 0.6, 2.7, 12.15, 2.35);
}

pres.writeFile({ fileName: "artifacts/helix-os-multiagent-status-and-plan.pptx" });