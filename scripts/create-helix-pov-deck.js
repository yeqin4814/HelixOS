#!/usr/bin/env node
/**
 * Helix OS — Point of View Deck
 *
 * Thesis: Helix OS is the experience layer for human-agent workflow
 *         across every data substrate pharma CDOs buy.
 *
 * Structure (20 slides):
 *   Part 1 — The POV         (slides 1-4)
 *   Part 2 — Helix Assets    (slides 5-10)
 *   Part 3 — Differentiation (slide 11)
 *   Part 4 — Playbooks       (slides 12-17)
 *   Part 5 — Roadmap / Ask   (slides 18-20)
 */

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Helix OS";
pres.company = "Helix OS";
pres.subject = "Helix OS Point of View — Experience Layer for Human-Agent Workflow";
pres.title = "Helix OS POV";
pres.lang = "en-US";

const colors = {
  navy: "0E1A2B",
  cobalt: "1D4ED8",
  sky: "93C5FD",
  white: "FFFFFF",
  slate: "334155",
  gray: "64748B",
  light: "F8FAFC",
  ink: "1F2937",
  mint: "0EA5A4",
  amber: "F59E0B",
  rose: "E11D48",
  green: "16A34A",
  violet: "7C3AED",
  // substrate accent palette
  foundry: "0B1F3A",
  snowflake: "29B5E8",
  databricks: "FF3621",
  aws: "FF9900",
  azure: "0078D4"
};

function notes(slide, lines) {
  if (!lines) return;
  const arr = Array.isArray(lines) ? lines : [lines];
  if (typeof slide.addNotes === "function") {
    slide.addNotes(...arr.map((l) => String(l)));
  }
}

function frame(slide, title, eyebrow) {
  slide.background = { color: colors.white };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.333, h: 0.78,
    fill: { color: colors.navy }, line: { color: colors.navy }
  });
  if (eyebrow) {
    slide.addText(eyebrow.toUpperCase(), {
      x: 0.45, y: 0.10, w: 11.8, h: 0.22,
      fontFace: "Calibri", fontSize: 10, bold: true, color: colors.mint,
      charSpacing: 4, margin: 0
    });
  }
  slide.addText(title, {
    x: 0.45, y: eyebrow ? 0.30 : 0.18, w: 11.8, h: 0.42,
    fontFace: "Calibri", fontSize: 20, bold: true, color: colors.white, margin: 0
  });
  slide.addText("Helix OS | Point of View | June 2026", {
    x: 0.45, y: 7.18, w: 12.4, h: 0.2,
    fontFace: "Calibri", fontSize: 10, color: colors.gray, margin: 0, align: "right"
  });
}

// ─── Slide types ─────────────────────────────────────────────

function addCover(eyebrow, title, subtitle, footline, n) {
  const slide = pres.addSlide();
  slide.background = { color: colors.navy };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.18, h: 7.5,
    fill: { color: colors.mint }, line: { color: colors.mint }
  });
  slide.addText(eyebrow.toUpperCase(), {
    x: 0.7, y: 1.6, w: 11.6, h: 0.3,
    fontFace: "Calibri", fontSize: 11, bold: true, color: colors.mint, charSpacing: 6
  });
  slide.addText(title, {
    x: 0.7, y: 2.0, w: 11.6, h: 1.6,
    fontFace: "Calibri", fontSize: 38, bold: true, color: colors.white, margin: 0
  });
  slide.addText(subtitle, {
    x: 0.7, y: 3.7, w: 11.6, h: 1.0,
    fontFace: "Calibri", fontSize: 20, color: colors.sky, margin: 0
  });
  if (footline) {
    slide.addText(footline, {
      x: 0.7, y: 6.6, w: 11.6, h: 0.4,
      fontFace: "Calibri", fontSize: 12, color: colors.gray, italic: true
    });
  }
  notes(slide, n);
}

function addManifesto(headline, body, n) {
  const slide = pres.addSlide();
  slide.background = { color: colors.navy };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 3.4, w: 13.333, h: 0.04,
    fill: { color: colors.mint }, line: { color: colors.mint }
  });
  slide.addText(headline, {
    x: 0.8, y: 1.4, w: 11.7, h: 1.9,
    fontFace: "Calibri", fontSize: 30, bold: true, color: colors.white, valign: "middle"
  });
  slide.addText(body, {
    x: 0.8, y: 3.6, w: 11.7, h: 3.2,
    fontFace: "Calibri", fontSize: 16, color: colors.sky, valign: "top"
  });
  notes(slide, n);
}

function addBullets(title, eyebrow, subtitle, bullets, n) {
  const slide = pres.addSlide();
  frame(slide, title, eyebrow);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55, y: 0.98, w: 12.1, h: 0.4,
      fontFace: "Calibri", fontSize: 15, color: colors.slate, italic: true
    });
  }
  const runs = bullets.map((b) => ({ text: `${b}\n`, options: { bullet: { indent: 20 } } }));
  slide.addText(runs, {
    x: 0.85, y: 1.5, w: 11.8, h: 5.6,
    fontFace: "Calibri", fontSize: 14, color: colors.slate, valign: "top",
    paraSpaceAfter: 6
  });
  notes(slide, n);
}

function addThreeCol(title, eyebrow, subtitle, cols, n) {
  const slide = pres.addSlide();
  frame(slide, title, eyebrow);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55, y: 0.98, w: 12.1, h: 0.4,
      fontFace: "Calibri", fontSize: 15, color: colors.slate, italic: true
    });
  }
  const colW = 4.05;
  const gap = 0.15;
  cols.forEach((c, idx) => {
    const x = 0.55 + idx * (colW + gap);
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: 1.5, w: colW, h: 0.5,
      fill: { color: c.accent || colors.cobalt }, line: { color: c.accent || colors.cobalt }
    });
    slide.addText(c.header, {
      x: x + 0.18, y: 1.52, w: colW - 0.36, h: 0.46,
      fontFace: "Calibri", fontSize: 14, bold: true, color: colors.white, valign: "middle"
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: 2.0, w: colW, h: 5.0,
      fill: { color: colors.light }, line: { color: "D9E2EC", pt: 1 }
    });
    if (c.tagline) {
      slide.addText(c.tagline, {
        x: x + 0.2, y: 2.1, w: colW - 0.4, h: 0.7,
        fontFace: "Calibri", fontSize: 12, italic: true, color: colors.gray, valign: "top"
      });
    }
    const runs = c.bullets.map((b) => ({ text: `${b}\n`, options: { bullet: { indent: 14 } } }));
    slide.addText(runs, {
      x: x + 0.2, y: c.tagline ? 2.8 : 2.15, w: colW - 0.4, h: 4.0,
      fontFace: "Calibri", fontSize: 11, color: colors.slate, valign: "top",
      paraSpaceAfter: 4
    });
  });
  notes(slide, n);
}

function addTable(title, eyebrow, subtitle, headers, rows, n) {
  const slide = pres.addSlide();
  frame(slide, title, eyebrow);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55, y: 0.98, w: 12.1, h: 0.4,
      fontFace: "Calibri", fontSize: 15, color: colors.slate, italic: true
    });
  }
  const headerRow = headers.map((h) => ({
    text: h,
    options: {
      bold: true, color: colors.white, fill: { color: colors.navy },
      align: "left", valign: "middle", fontFace: "Calibri", fontSize: 11
    }
  }));
  const bodyRows = rows.map((r) =>
    r.map((cell, i) => ({
      text: typeof cell === "string" ? cell : cell.text,
      options: {
        color: typeof cell === "object" && cell.color ? cell.color : colors.slate,
        fill: { color: i === 0 ? colors.light : colors.white },
        align: "left", valign: "middle",
        fontFace: "Calibri", fontSize: 10,
        bold: i === 0, margin: 0.04
      }
    }))
  );
  slide.addTable([headerRow, ...bodyRows], {
    x: 0.45, y: 1.55, w: 12.45,
    colW: headers.map((_, i) => i === 0 ? 2.5 : (12.45 - 2.5) / (headers.length - 1)),
    border: { type: "solid", color: "D9E2EC", pt: 0.5 },
    rowH: 0.42
  });
  notes(slide, n);
}

/**
 * Substrate playbook slide.
 * Four quadrants: Adapter Surface / Identity / Compute Placement / Distribution
 * Bottom band: 90-day plan + risk
 */
function addPlaybook(opts) {
  const { eyebrow, title, accent, tagline, why, quadrants, plan, risk, n } = opts;
  const slide = pres.addSlide();
  frame(slide, title, eyebrow);

  // Subtitle row with "Why" lozenge
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.45, y: 0.95, w: 0.18, h: 0.5,
    fill: { color: accent }, line: { color: accent }
  });
  slide.addText(tagline, {
    x: 0.7, y: 0.95, w: 8.3, h: 0.5,
    fontFace: "Calibri", fontSize: 14, bold: true, color: colors.ink, valign: "middle"
  });
  slide.addText(`WHY: ${why}`, {
    x: 9.05, y: 0.95, w: 3.9, h: 0.5,
    fontFace: "Calibri", fontSize: 10, italic: true, color: colors.gray, valign: "middle", align: "right"
  });

  // 2x2 quadrant grid
  const quadW = 6.15;
  const quadH = 2.35;
  const startX = 0.45;
  const startY = 1.6;
  const gapX = 0.2;
  const gapY = 0.15;
  const positions = [
    { x: startX, y: startY },
    { x: startX + quadW + gapX, y: startY },
    { x: startX, y: startY + quadH + gapY },
    { x: startX + quadW + gapX, y: startY + quadH + gapY }
  ];

  quadrants.forEach((q, i) => {
    const { x, y } = positions[i];
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w: quadW, h: quadH, rectRadius: 0.08,
      fill: { color: colors.light }, line: { color: "D9E2EC", pt: 1 }
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 0.08, h: quadH,
      fill: { color: accent }, line: { color: accent }
    });
    slide.addText(q.label.toUpperCase(), {
      x: x + 0.25, y: y + 0.1, w: quadW - 0.4, h: 0.3,
      fontFace: "Calibri", fontSize: 10, bold: true, color: accent, charSpacing: 3
    });
    slide.addText(q.headline, {
      x: x + 0.25, y: y + 0.4, w: quadW - 0.4, h: 0.4,
      fontFace: "Calibri", fontSize: 13, bold: true, color: colors.navy
    });
    const runs = q.items.map((b) => ({ text: `${b}\n`, options: { bullet: { indent: 12 } } }));
    slide.addText(runs, {
      x: x + 0.3, y: y + 0.85, w: quadW - 0.5, h: quadH - 0.95,
      fontFace: "Calibri", fontSize: 10, color: colors.slate, valign: "top",
      paraSpaceAfter: 2
    });
  });

  // Footer band — plan + risk
  const footY = startY + quadH * 2 + gapY + 0.05;
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.45, y: footY, w: 12.5, h: 0.55,
    fill: { color: colors.navy }, line: { color: colors.navy }
  });
  slide.addText(`90-DAY PLAN: ${plan}`, {
    x: 0.6, y: footY, w: 8.4, h: 0.55,
    fontFace: "Calibri", fontSize: 11, bold: true, color: colors.white, valign: "middle"
  });
  slide.addText(`KEY RISK: ${risk}`, {
    x: 9.1, y: footY, w: 3.7, h: 0.55,
    fontFace: "Calibri", fontSize: 10, italic: true, color: colors.amber, valign: "middle", align: "right"
  });

  notes(slide, n);
}

// ═══════════════════════════════════════════════════════════════════════════
// PART 1 — THE POV
// ═══════════════════════════════════════════════════════════════════════════

// Slide 1 — Cover
addCover(
  "Point of View",
  "Helix OS is the experience layer for human-agent workflow",
  "across every data substrate pharma CDOs buy",
  "Foundry · Snowflake · Databricks · AWS · Azure — cloud-neutral by design",
  [
    "Open with the thesis as a single declarative sentence.",
    "This is a POV, not a product pitch. Frame it that way."
  ]
);

// Slide 2 — The CDO's reality
addBullets(
  "The CDO's Reality",
  "Part 1 · Problem",
  "Every pharma CDO sits on top of 3-5 data substrates they did not choose to combine",
  [
    "Top-20 pharma data estates are heterogeneous by acquisition: Foundry pockets from one BU, Snowflake from another, Databricks for ML, AWS HealthLake for FHIR, on-prem OMOP warehouses for RWE.",
    "Each substrate ships its own catalog, governance UX, agent attempts, and access workflow — none of which compose.",
    "CDOs are accountable for asset quality, access governance, evidence integrity, and signal triage across all of them — with no unified surface to act through.",
    "Vendor agent platforms (Foundry AIP, Snowflake Cortex, Databricks Mosaic, Bedrock Agents) optimize for their own substrate and stop at the data layer. None deliver a regulated, persona-themed, human-in-the-loop workflow.",
    "Result: the CDO function operates with N+1 disconnected control planes — N substrate UIs plus a slide deck — and N+1 places for governance to fail."
  ],
  [
    "Anchor the problem in the CDO's accountability, not in technology.",
    "The unifying surface is the missing layer — and it must be cloud-neutral."
  ]
);

// Slide 3 — The Helix POV (the thesis slide)
addManifesto(
  "Helix OS is the experience layer for human-agent workflow.",
  "We do not own your data. We do not move your data. We do not replace your data platform.\n\nWe are the regulated, persona-themed, agent-native surface where CDOs, scientists, and reviewers do the work — on top of whichever data substrate the customer has already bought.\n\nFoundry, Snowflake, Databricks, AWS, Azure — each is a substrate. Helix is the layer above.",
  [
    "This is the spine. Every other slide pays back to this one.",
    "Note the negatives: we do not own/move/replace data. That is the cloud-neutral promise."
  ]
);

// Slide 4 — Why now
addBullets(
  "Why This Window, Why Now",
  "Part 1 · Timing",
  "Three concurrent shifts make the experience layer the next contested surface",
  [
    "Agent fabrics matured in 2025-26 — multi-agent orchestration is now production-viable (LangGraph, Mastra, AutoGen), and pharma is past the 'is this real?' stage.",
    "Multi-substrate is the default — every top-20 pharma is multi-cloud and multi-warehouse. The single-platform bet (Foundry-only, Snowflake-only) is no longer defensible at the CDO level.",
    "Regulatory expectations hardened — 21 CFR Part 11, EU AI Act, HIPAA. Agent workflows now require human checkpoints, audit trails, and policy enforcement as table stakes.",
    "Substrate vendors are racing down — Cortex, Mosaic, AIP, Bedrock Agents all want to be the agent layer. They will solve agent-on-their-substrate. None will solve agent-across-substrates with regulated UX.",
    "The window: 18-24 months to establish the experience layer as a distinct, neutral category — before customers conclude their substrate vendor's bundled agent UI is 'good enough.'"
  ],
  [
    "Three converging shifts: agents real, multi-substrate default, regulation hardened.",
    "Window framing: 18-24 months. Substrate vendors are not yet credible at the experience layer."
  ]
);

// ═══════════════════════════════════════════════════════════════════════════
// PART 2 — HELIX OS ASSETS
// ═══════════════════════════════════════════════════════════════════════════

// Slide 5 — Helix OS at a glance
addBullets(
  "Helix OS at a Glance",
  "Part 2 · Assets",
  "What ships today, and why the architecture is shaped the way it is",
  [
    "Five layers: Persona Experience → Workflow Orchestration → Agent Fabric → Semantic Layer (EASL) → Substrate Adapters",
    "16 persona-themed workspaces — Command Center, Evidence Center, Research Notebook, Dossier, Quality, Safety, Marketplace, Governance, Lineage, Observability, AI Model Registry, Jarvis, and more — each a distinct UI/UX for a distinct CDO function.",
    "Next.js 16 + RSC, 622 TSX components, monorepo (packages/core/{agents, db, plugins, shell, tenant, ui}) — the experience layer is genuinely a layer, not a thin wrapper.",
    "Cloud-neutral by construction: no part of the stack assumes a specific substrate. Every data read goes through packages/core/db; every agent tool goes through packages/core/agents.",
    "Deployed today against on-prem OMOP + SQLite/Turso. Foundry, Snowflake, Databricks, AWS adapters are pluggable instances of the same pattern."
  ],
  [
    "The architecture predates the cloud-neutral positioning — it was always built this way.",
    "16 personas is a moat: nobody else has built a regulated CDO workspace this opinionated."
  ]
);

// Slide 6 — Agent fabric
addBullets(
  "Asset · The Agent Fabric",
  "Part 2 · Assets",
  "11 platform agents + 50+ specialized sub-agents — multi-agent supervisor topology",
  [
    "Platform agents: Maestro (orchestrator), Policy, Quality, Access, KPI, Brokerage, Scientific, Safety, Signal, Evidence, Search.",
    "Each platform agent supervises a tree of specialized sub-agents — e.g. Quality Agent supervises Profile, Drift, Coverage, Lineage Validator, OMOP Conformance, DQD Bridge.",
    "Topology: AbstractOrchestrator + LangGraph + Mastra middleware for tier routing (Gemma 4 E4B fast tier ~430ms · Qwen 35B reasoning tier ~1.2s on self-hosted Blackwell GB10).",
    "Substrate-aware: every agent receives a Substrate Context from EASL — same agent code runs against Foundry Ontology, Snowflake Cortex objects, or Databricks Unity Catalog entities.",
    "Differentiation: the only multi-agent supervisor for regulated pharma CDO work. Foundry AIP Chatbot is single-agent-with-tools. Cortex / Mosaic are framework SDKs, not productized supervisor topologies."
  ],
  [
    "The multi-agent topology is the durable technical moat.",
    "Substrate context is how the same agent fabric runs across all substrates."
  ]
);

// Slide 7 — EASL
addBullets(
  "Asset · EASL — Enterprise Agentic Semantic Layer",
  "Part 2 · Assets",
  "The semantic abstraction that makes cloud-neutrality real, not aspirational",
  [
    "EASL is composed of five sub-agents: Modeling, Context, Memory, Retrieval, Compliance.",
    "Canonical entities (Asset, Policy, AccessRequest, Cohort, Signal, Memo, Protocol, Dossier, Lineage) are defined ONCE in lib/domain — substrate-agnostic.",
    "Each substrate adapter projects these canonical entities into its native surface: Foundry Ontology, Snowflake schemas + Cortex objects, Databricks Unity Catalog tables, AWS HealthLake FHIR resources.",
    "EASL Compliance sub-agent enforces policy at the semantic layer — once, not per-substrate — so 21 CFR Part 11 / HIPAA controls are uniform regardless of where data lives.",
    "EASL Memory persists agent state across sessions and substrates — a Cohort definition created against Snowflake is replayable against Databricks tomorrow."
  ],
  [
    "EASL is the non-obvious asset. Without it, cloud-neutrality is marketing — with it, it's an architecture.",
    "The Memory sub-agent is the long-term moat: state outlives substrate choice."
  ]
);

// Slide 8 — Substrate Adapter Pattern (THE lever)
addBullets(
  "Asset · The Substrate Adapter Pattern",
  "Part 2 · Assets — Cornerstone",
  "One pattern, N substrates — the architectural lever behind the cloud-neutral promise",
  [
    "Every substrate integration implements the same four-surface contract: Adapter (data I/O), Identity (auth/RBAC bridge), Compute Placement (where Helix runs in the customer's tenancy), Distribution (how Helix ships through the substrate's marketplace).",
    "Adapter surface: implements packages/core/db's SubstrateClient interface (read, write, query, transact, subscribe). Foundry uses OSDK; Snowflake uses snowflake-sdk; Databricks uses databricks-sql + Unity Catalog SDK; AWS uses native SDKs + HealthLake.",
    "Identity surface: bridges Better Auth to the substrate's IdP (Foundry SSO, Snowflake OAuth, Databricks SCIM, AWS IAM Identity Center).",
    "Compute placement: Helix runs in customer tenancy when required (Foundry-adjacent enclave, SPCS container, Databricks App, EKS) — the customer's compliance perimeter is preserved.",
    "Distribution: Helix is published as a substrate-native product when the substrate offers one (Foundry Marketplace, Snowflake Native App, Databricks Apps, AWS Marketplace).",
    "Net effect: adding the Nth substrate is implementation work, not architectural work. The first adapter (Foundry) proves the pattern; Snowflake and Databricks are 2-3 months each after that."
  ],
  [
    "This is THE slide that justifies the strategy. Spend time here.",
    "Four-surface contract is the durable artifact — it survives any specific substrate's API churn."
  ]
);

// Slide 9 — Inference tier (neutrality on models too)
addBullets(
  "Asset · The Inference Tier",
  "Part 2 · Assets",
  "Self-hosted edge for latency-critical paths, hosted models everywhere else — model neutrality matches substrate neutrality",
  [
    "Self-hosted Blackwell GB10: Qwen 35B MTP on :11434 for reasoning (~1.2s), Gemma 4 E4B QAT on :11432 for fast tier (~430ms), nomic-embed-text on :11435 for embeddings.",
    "Routed by tier in middleware — agents declare 'fast' or 'reasoning' and the platform routes accordingly. No business logic touches model identity.",
    "Hosted models pluggable per tenancy — Foundry LLM Gateway, Bedrock, Azure OpenAI, Vertex, Anthropic direct — all addressable as additional tiers without code change.",
    "Why this matters for the POV: customers who require BYOM or hosted-only deployments are first-class — model neutrality is the same architectural principle as substrate neutrality.",
    "Cost posture: per-request marginal cost approaches zero for the fast tier on sunk Blackwell hardware. For hosted-only tenancies, the customer pays their substrate vendor; Helix takes no model-token margin."
  ],
  [
    "Inference neutrality + substrate neutrality = the full neutrality stance.",
    "The Blackwell deployment shipped this week is the proof point for self-hosted viability."
  ]
);

// Slide 10 — Regulated workflow primitives
addBullets(
  "Asset · Regulated Workflow Primitives",
  "Part 2 · Assets",
  "What makes Helix the only experience layer credible for top-20 pharma",
  [
    "Living Case Workflow pattern (Phase 12 origin): URL-backed tab state + local workspace signals + AI audit timeline separate from human reviewer timeline. Generalized from Research Notebook to Evidence Center, Dossier, Safety review.",
    "Persona-themed shells: 16 distinct UIs with distinct palettes, sidebar surfaces, and KPI sets — Scientific Director, Quality Lead, Access Steward, Signal Reviewer, Brokerage Manager, Policy Owner, Dossier Lead.",
    "Human-in-the-loop primitives: checkpoint, approve, override, escalate, sign — first-class operations the agent fabric defers to, with full audit and policy enforcement.",
    "Immutable audit substrate: every AI action, human decision, and policy evaluation is recorded with cryptographic chain. Substrate-agnostic — the audit log is Helix's, not the customer's data platform's.",
    "Compliance-grade observability: Langfuse + custom trace middleware + AI Model Registry — for FDA / EMA / regulator-grade reproducibility of agent decisions."
  ],
  [
    "These primitives are the 3-year head start. Even if a substrate vendor decided to build a CDO workspace tomorrow, regulated UX takes years to mature.",
    "Living Case Workflow is the named pattern — keep that terminology external."
  ]
);

// ═══════════════════════════════════════════════════════════════════════════
// PART 3 — DIFFERENTIATION
// ═══════════════════════════════════════════════════════════════════════════

// Slide 11 — Differentiator matrix
addTable(
  "How Helix Differs From Every Adjacent Category",
  "Part 3 · Differentiation",
  "Substrate-bundled agent UIs solve substrate problems; point-solution agents solve task problems; Helix solves the CDO workspace problem",
  ["Alternative", "What it does well", "Where it stops", "Helix's edge"],
  [
    ["Palantir Foundry AIP", "Ontology-native agent on Foundry data", "Single-agent topology; Foundry-only; not a regulated CDO workspace", "Multi-agent supervisor, cloud-neutral, persona-themed CDO UX"],
    ["Snowflake Cortex (Search, Analyst, Agents)", "Tight integration with Snowflake objects and Cortex Search", "Snowflake-only; chat UX, no persona workspaces; no Quality/Access/Policy agents", "16 persona shells + 11 platform agents covering full CDO scope"],
    ["Databricks Mosaic AI Agent Framework", "Strong agent SDK + Unity Catalog integration", "Framework, not a product; no UX; Databricks-substrate-bound", "Productized experience layer with regulated UX out of the box"],
    ["AWS Bedrock Agents / HealthLake", "Hosted models + FHIR-native data", "Loose primitives; no opinionated CDO workspace; integration work per customer", "Pre-built CDO workspaces, ships as Marketplace SaaS or BYOL"],
    ["Hippocratic / Glass / point-solution clinical agents", "Deep vertical task (patient ops, diagnostic Q&A)", "Single-task; not CDO-shaped; no multi-substrate, no governance scope", "Horizontal CDO operating system, not a single agent app"],
    ["Build-your-own (consulting + internal team)", "Customized to the customer", "12-24 months, ongoing maintenance burden, no regulatory pattern library", "Ship in weeks, regulated UX patterns inherited from Helix's other deployments"]
  ],
  [
    "Reading order: scan left columns first to establish 'they're good at X but stop at Y', then Helix column shows the gap.",
    "Key distinction to repeat: substrate-bundled = locked to that substrate. Helix = the surface above all of them."
  ]
);

// ═══════════════════════════════════════════════════════════════════════════
// PART 4 — IMPLEMENTATION PLAYBOOKS
// ═══════════════════════════════════════════════════════════════════════════

// Slide 12 — Playbook overview
addThreeCol(
  "The Implementation Playbook — One Pattern, Four Substrates",
  "Part 4 · Playbooks",
  "Every substrate integration delivers the same four surfaces; the substrate determines the implementation, not the shape",
  [
    {
      header: "ADAPTER + IDENTITY",
      accent: colors.cobalt,
      tagline: "Where customer data lives, who is allowed to act on it",
      bullets: [
        "SubstrateClient implementation (read / write / query / subscribe)",
        "EASL canonical entity projection into substrate-native objects",
        "IdP bridge (SSO / OAuth / SCIM / IAM Identity Center)",
        "RBAC mapping from Helix roles to substrate-native principals"
      ]
    },
    {
      header: "COMPUTE PLACEMENT",
      accent: colors.violet,
      tagline: "Where Helix processes run inside the customer's perimeter",
      bullets: [
        "Foundry-adjacent secure enclave (Path B co-deploy)",
        "Snowflake SPCS container services",
        "Databricks Apps (now GA)",
        "AWS EKS / ECS in customer VPC",
        "Self-hosted on-prem (Blackwell pattern)"
      ]
    },
    {
      header: "DISTRIBUTION",
      accent: colors.green,
      tagline: "How customers acquire and deploy Helix",
      bullets: [
        "Foundry Marketplace product",
        "Snowflake Native App",
        "Databricks Apps listing",
        "AWS Marketplace (SaaS or BYOL)",
        "Direct license + customer cluster"
      ]
    }
  ],
  [
    "Three pillars: data+identity, compute placement, distribution. Every playbook fills these in.",
    "The shape is constant; only the substrate-native implementation varies."
  ]
);

// Slide 13 — Foundry playbook
addPlaybook({
  eyebrow: "Part 4 · Playbook 1 of 4",
  title: "Foundry Playbook",
  accent: colors.foundry,
  tagline: "Helix as experience layer; Foundry Ontology as substrate of record",
  why: "Pharma reference pedigree, FedRAMP High, federated catalog story already productized",
  quadrants: [
    {
      label: "Adapter Surface",
      headline: "OSDK + Ontology projection",
      items: [
        "Project canonical entities to Foundry Object Types via OSDK (TypeScript)",
        "Mirror Helix mutations as Foundry Actions",
        "Read via OSDK queries; write via Action invocations",
        "Optional: register Helix as a Foundry Functions source for callbacks"
      ]
    },
    {
      label: "Identity",
      headline: "Foundry SSO + role mapping",
      items: [
        "OIDC bridge: Foundry IdP → Better Auth session",
        "Map Helix personas to Foundry role/marking/purpose principals",
        "Honor Foundry's purpose-based access controls in agent tool gating"
      ]
    },
    {
      label: "Compute Placement",
      headline: "Co-deploy in customer's Foundry-adjacent enclave",
      items: [
        "Helix runs in customer VPC; reads/writes Foundry over OSDK",
        "Self-hosted inference acceptable; or Foundry LLM Gateway as additional tier",
        "Audit log remains in Helix's substrate, mirrored to Foundry"
      ]
    },
    {
      label: "Distribution",
      headline: "Foundry Marketplace product",
      items: [
        "Package as a Marketplace product for installed Foundry pharma accounts",
        "Customer onboarding bypasses net-new vendor procurement",
        "Apollo deployment pipeline takes over multi-site rollout"
      ]
    }
  ],
  plan: "Months 1-2 build OSDK adapter MVP. Month 3 ship Marketplace product. Months 4-6 onboard 2-3 named pharma accounts.",
  risk: "Foundry team treats Helix as competitive — mitigate via co-sell pre-conversation",
  n: [
    "Foundry is the first concrete instance of the substrate-adapter pattern.",
    "Marketplace distribution is the strategic prize."
  ]
});

// Slide 14 — Snowflake playbook
addPlaybook({
  eyebrow: "Part 4 · Playbook 2 of 4",
  title: "Snowflake Playbook",
  accent: colors.snowflake,
  tagline: "Helix as experience layer; Snowflake (schemas + Cortex) as substrate of record",
  why: "Most pharma customers run RWE, claims, and CRM on Snowflake; Native App distribution scales fast",
  quadrants: [
    {
      label: "Adapter Surface",
      headline: "snowflake-sdk + Cortex tool integration",
      items: [
        "Project canonical entities to Snowflake schemas (per-tenancy DB)",
        "Agent tools wrap Cortex Search & Cortex Analyst as callable functions",
        "OMOP CDM mappings ship as a Snowflake Native App bundle",
        "Lineage written to Snowflake's native lineage + Helix audit"
      ]
    },
    {
      label: "Identity",
      headline: "Snowflake OAuth + RBAC mapping",
      items: [
        "External OAuth (Okta / Azure AD) federated through Snowflake",
        "Map Helix personas to Snowflake roles + warehouses",
        "Honor Snowflake column-/row-level policies in agent reads"
      ]
    },
    {
      label: "Compute Placement",
      headline: "Snowpark Container Services (SPCS) inside customer account",
      items: [
        "Helix runs as an SPCS container service inside customer Snowflake account",
        "No data leaves Snowflake — UI calls SPCS endpoint over secure mesh",
        "Inference: Cortex models as default tier; BYOM container as reasoning tier"
      ]
    },
    {
      label: "Distribution",
      headline: "Snowflake Native App on Snowflake Marketplace",
      items: [
        "Listed as a Native App — install in target Snowflake account in minutes",
        "Customer billing through Snowflake's marketplace plumbing",
        "Versioned releases follow Native App lifecycle"
      ]
    }
  ],
  plan: "Months 1-2 prototype SubstrateClient against Snowflake + Cortex. Months 3-4 SPCS containerization. Months 5-6 Native App listing.",
  risk: "Cortex Agents matures fast — must publish Native App before customers conclude Cortex is enough",
  n: [
    "Snowflake is the second adapter and the largest installed-base opportunity.",
    "Native App distribution is the asymmetric channel benefit, parallel to Foundry Marketplace."
  ]
});

// Slide 15 — Databricks playbook
addPlaybook({
  eyebrow: "Part 4 · Playbook 3 of 4",
  title: "Databricks Playbook",
  accent: colors.databricks,
  tagline: "Helix as experience layer; Databricks (Delta + Unity Catalog) as substrate of record",
  why: "Most pharma ML / discovery teams run on Databricks; Mosaic + Unity Catalog are the agent + governance substrate",
  quadrants: [
    {
      label: "Adapter Surface",
      headline: "databricks-sql + Unity Catalog SDK",
      items: [
        "Project canonical entities to Delta tables; register in Unity Catalog",
        "Agent tools call Mosaic AI Agent Framework endpoints for in-substrate inference",
        "Lineage via Unity Catalog's native lineage graph + Helix audit",
        "Notebook-shaped exports for ML team consumption"
      ]
    },
    {
      label: "Identity",
      headline: "Databricks SSO + SCIM",
      items: [
        "SCIM provisioning syncs Helix personas to Databricks groups",
        "Honor Unity Catalog grants in agent reads — no privilege escalation in agent layer",
        "Map service principals for backend agent operations"
      ]
    },
    {
      label: "Compute Placement",
      headline: "Databricks Apps (GA)",
      items: [
        "Helix UI deployed as a Databricks App in customer workspace",
        "Serverless SQL warehouses for queries; classic compute for ML-adjacent agents",
        "Inference: Mosaic-served models as default tier; BYOM as reasoning tier"
      ]
    },
    {
      label: "Distribution",
      headline: "Databricks Apps + Partner Connect",
      items: [
        "Publish as a Databricks App available across customer workspaces",
        "Partner Connect listing for trial-driven acquisition",
        "Marketplace listing once Databricks Marketplace supports app products at scale"
      ]
    }
  ],
  plan: "Months 1-2 SubstrateClient + Unity Catalog integration. Months 3-4 Databricks App packaging. Months 5-6 Partner Connect launch.",
  risk: "Mosaic Agent Framework competes for the same agent mindshare — position Helix as workspace, not framework",
  n: [
    "Databricks Apps reaching GA is what makes this playbook tractable in 2026.",
    "Mosaic positioning: framework vs. product — keep the distinction sharp."
  ]
});

// Slide 16 — AWS playbook
addPlaybook({
  eyebrow: "Part 4 · Playbook 4 of 4",
  title: "AWS-Native Playbook",
  accent: colors.aws,
  tagline: "Helix as experience layer; AWS (HealthLake + Redshift + S3) as substrate of record",
  why: "AWS-first pharma customers, FedRAMP / HIPAA postures, FHIR-native data via HealthLake",
  quadrants: [
    {
      label: "Adapter Surface",
      headline: "AWS SDK + HealthLake FHIR + OMOP-on-Redshift",
      items: [
        "FHIR resource projection from canonical entities via HealthLake API",
        "OMOP CDM warehouse on Redshift; SQL agent tool with row-level guardrails",
        "S3 + Glue for cohort exports and dossier artifacts",
        "Bedrock Knowledge Bases as RAG substrate option"
      ]
    },
    {
      label: "Identity",
      headline: "IAM Identity Center + Cognito",
      items: [
        "Federated SSO via IAM Identity Center (formerly AWS SSO)",
        "Cognito for external partner / sponsor access flows",
        "RBAC mapped to IAM policies + Lake Formation grants",
        "AWS PrivateLink for tenant network isolation"
      ]
    },
    {
      label: "Compute Placement",
      headline: "EKS / ECS in customer VPC",
      items: [
        "Helix deployed as EKS workload (preferred) or ECS Fargate",
        "Inference: Bedrock as default tier (Claude, Llama, Nova); BYOM via SageMaker endpoints for reasoning",
        "PrivateLink for VPC-isolated agent traffic"
      ]
    },
    {
      label: "Distribution",
      headline: "AWS Marketplace (SaaS contract or BYOL)",
      items: [
        "AWS Marketplace listing — SaaS contract pricing or bring-your-own-license",
        "Procurement through customer's existing AWS spend commitments",
        "CloudFormation / CDK templates for one-click deployment"
      ]
    }
  ],
  plan: "Months 1-2 HealthLake FHIR adapter + Redshift OMOP. Months 3-4 EKS reference deployment. Months 5-6 Marketplace listing + first pilot.",
  risk: "FedRAMP authorization is multi-month; sequence pilot customers who don't require it first",
  n: [
    "AWS is the broadest substrate — most pharma have AWS as default cloud.",
    "Marketplace + EDP spend commitment is the procurement unlock."
  ]
});

// Slide 17 — Multi-substrate federation
addBullets(
  "Multi-Substrate Federation",
  "Part 4 · Playbook 5 — the why-cloud-neutral-pays-back slide",
  "What customers get that they cannot get from any single substrate vendor",
  [
    "Same Helix workspace, same agent fabric, federated across the customer's actual data estate — Snowflake RWE + Databricks ML + Foundry catalog + AWS HealthLake FHIR queryable from one Cohort Builder, one Evidence Center, one Dossier.",
    "Substrate-agnostic canonical entities mean a Cohort defined Tuesday against Snowflake is queryable Wednesday against Databricks without redefinition.",
    "Federated Search Agent unifies Helix's catalog with substrate-native catalogs (Foundry Object Explorer, Snowflake Horizon, Unity Catalog, AWS Glue Data Catalog) — single search across heterogeneous metadata.",
    "Cross-substrate lineage: the EASL Modeling sub-agent walks lineage across substrate boundaries — a dossier figure can trace its provenance back through Databricks Delta to Snowflake source to Foundry policy approval.",
    "This is the deliverable no substrate vendor can credibly ship, by definition. It is the cloud-neutral dividend, and it is Helix's defensible category."
  ],
  [
    "This is the slide that makes cloud-neutrality strategic rather than tactical.",
    "Federated lineage and cross-substrate canonical entities are the things no single-substrate vendor can offer."
  ]
);

// ═══════════════════════════════════════════════════════════════════════════
// PART 5 — ROADMAP & ASK
// ═══════════════════════════════════════════════════════════════════════════

// Slide 18 — 12-month sequence
addTable(
  "12-Month Sequence",
  "Part 5 · Roadmap",
  "Substrate-adapter pattern, deployed in priority order against customer pull",
  ["Quarter", "Substrate Focus", "Deliverable", "Customer Proof"],
  [
    ["Q3 2026", "Foundry", "OSDK adapter MVP + Marketplace listing", "2 Foundry-installed pharma pilots"],
    ["Q4 2026", "Snowflake", "snowflake-sdk adapter + SPCS containerization", "1 RWE-on-Snowflake pilot; Native App draft"],
    ["Q1 2027", "Databricks", "databricks-sql + Unity Catalog adapter + Databricks Apps listing", "1 discovery-on-Databricks pilot"],
    ["Q1 2027", "Federation", "Cross-substrate canonical entity + lineage walker (EASL Modeling extension)", "Demo: cohort defined on Snowflake, mirrored to Databricks"],
    ["Q2 2027", "AWS", "HealthLake FHIR + Redshift OMOP adapter + Marketplace SaaS listing", "1 FHIR-native pharma pilot"],
    ["Q2 2027", "Hardening", "All four adapters under shared SubstrateClient contract; cross-substrate audit & policy enforcement", "Reference architecture publishable"],
    ["Q3 2027", "Category", "Helix as 'experience layer' established in analyst category; named multi-substrate flagship customer", "Case study + analyst recognition"]
  ],
  [
    "Sequence rationale: Foundry first because we have the assessment + recommendation done; Snowflake second by installed-base size; Databricks third because Apps GA is the unlock; AWS fourth because FedRAMP is multi-month sidecar work.",
    "Federation deliverable in Q1 is what proves the strategy externally."
  ]
);

// Slide 19 — Investment ask
addBullets(
  "Investment Ask",
  "Part 5 · Ask",
  "What we need to operationalize the strategy in the next 12 months",
  [
    "Engineering: 2-engineer substrate-adapter pod (1 backend, 1 integrations). Same team builds Foundry → Snowflake → Databricks → AWS in sequence, accruing pattern fluency.",
    "Engineering: 1 EASL extension engineer to land cross-substrate canonical entity contract and federation primitives in Q4-Q1.",
    "Partnerships: dedicated GTM resource to manage Foundry / Snowflake / Databricks / AWS marketplace relationships and co-sell motions (this is procurement work, not selling).",
    "Field: 1 solutions engineer per substrate-pilot wave to land the first 2-3 reference customers per substrate.",
    "Procurement: confirm Foundry / Snowflake / Databricks / AWS partner program enrollment, marketplace listing fees, and any required certifications (esp. AWS FedRAMP path).",
    "Total approximate team: 4 engineers + 1 GTM + 1-2 SEs = 6-8 FTEs for the 12-month sequence. No re-platforming spend required."
  ],
  [
    "Total team ~6-8 FTE for a 12-month strategy that establishes the experience-layer category.",
    "Compare to Path C (re-platform on Foundry) which was 6-8 engineers for one substrate."
  ]
);

// Slide 20 — Manifesto close
addManifesto(
  "Pharma's data substrates will multiply.\nIts workflow surface must consolidate.",
  "Helix OS exists to be that surface.\n\nWe meet customers where their data already lives — Foundry, Snowflake, Databricks, AWS, Azure — and give the CDO function a single regulated, agent-native, persona-themed place to do the work.\n\nThe experience layer is the next contested surface in pharma data. We intend to define the category.",
  [
    "Close with the same thesis the deck opened on, sharpened.",
    "Final note: this is the category-creation play. Recommend, don't apologize."
  ]
);

const outputPath = "/Users/qin.ye/Documents/Projects/Helix/HelixOS/artifacts/helix-os-pov-experience-layer.pptx";
pres.writeFile({ fileName: outputPath }).then((fileName) => {
  console.log(`Saved: ${fileName}`);
});
