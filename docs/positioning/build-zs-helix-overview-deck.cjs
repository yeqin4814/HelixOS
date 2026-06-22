/**
 * Helix OS executive overview deck (ZS style, collateral-enriched).
 * Build:
 *   node docs/positioning/build-zs-helix-overview-deck.cjs
 */
const pptxgen = require("pptxgenjs");
const {
  addInsightTitle,
  addContextLine,
  addBulletList,
  addCalloutBox,
  addSourceFootnote,
  addContentFooter,
  addTitleLayoutArt,
  addSectionDivider,
  ensureTitleLength,
  TOKENS,
} = require("./build-zs-template-deck.cjs");

const { M, C, TITLE_FONT, BODY_FONT } = TOKENS;
const SHAPES = new pptxgen().shapes;

function addTopAccent(slide, color) {
  slide.addShape(SHAPES.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.08,
    fill: { color },
    line: { color, width: 0 },
  });
}

function addSimpleCard(slide, opts) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x: opts.x,
    y: opts.y,
    w: opts.w,
    h: opts.h,
    rectRadius: 0.06,
    fill: { color: opts.fill || C.white },
    line: { color: opts.line || C.line, width: 1 },
  });

  if (opts.accent) {
    slide.addShape(SHAPES.RECTANGLE, {
      x: opts.x,
      y: opts.y,
      w: opts.w,
      h: 0.1,
      fill: { color: opts.accent },
      line: { color: opts.accent, width: 0 },
    });
  }

  if (opts.title) {
    slide.addText(opts.title, {
      x: opts.x + 0.18,
      y: opts.y + 0.18,
      w: opts.w - 0.36,
      h: 0.26,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 13,
      bold: true,
      color: C.ink,
      align: "center",
    });
  }

  if (opts.metric) {
    slide.addText(opts.metric, {
      x: opts.x + 0.18,
      y: opts.y + 0.56,
      w: opts.w - 0.36,
      h: 0.52,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 28,
      bold: true,
      color: opts.metricColor || opts.accent || C.orange,
      align: "center",
    });
  }

  if (opts.body) {
    slide.addText(opts.body, {
      x: opts.x + 0.2,
      y: opts.y + (opts.metric ? 1.2 : 0.55),
      w: opts.w - 0.4,
      h: opts.metric ? 0.82 : opts.h - 0.68,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 11.5,
      color: C.grey,
      align: "center",
      valign: "mid",
    });
  }
}

function addFlowNode(slide, x, title, body, color) {
  addSimpleCard(slide, {
    x,
    y: 2.15,
    w: 2.78,
    h: 2.46,
    title,
    body,
    accent: color,
  });
}

function addArrow(slide, x, y) {
  slide.addShape(SHAPES.CHEVRON, {
    x,
    y,
    w: 0.3,
    h: 0.22,
    fill: { color: C.grey },
    line: { color: C.grey, width: 0 },
    adjustPoint: 0.63,
  });
}

function addKpiRow(slide, y, metric, before, after, impact) {
  slide.addShape(SHAPES.RECTANGLE, {
    x: M,
    y,
    w: 12.2,
    h: 0.68,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addText(metric, { x: M + 0.2, y: y + 0.2, w: 3.2, h: 0.2, fontFace: BODY_FONT, fontSize: 12, color: C.ink });
  slide.addText(before, { x: 4.5, y: y + 0.2, w: 2.2, h: 0.2, fontFace: BODY_FONT, fontSize: 12, color: C.grey, align: "center" });
  slide.addText(after, { x: 7.0, y: y + 0.2, w: 2.2, h: 0.2, fontFace: BODY_FONT, fontSize: 12, color: C.ink, align: "center" });
  slide.addText(impact, { x: 9.5, y: y + 0.2, w: 2.5, h: 0.2, fontFace: BODY_FONT, fontSize: 12, bold: true, color: C.teal, align: "center" });
}

function addSectionNote(slide, text) {
  slide.addText(text, {
    x: M,
    y: 3.56,
    w: 10.0,
    h: 0.25,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 17,
    color: C.paper,
  });
}

function buildDeck() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.company = "Helix OS";
  pres.subject = "Helix OS executive overview";
  pres.title = "Helix OS executive overview";
  pres.lang = "en-US";

  // Cover
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addTitleLayoutArt(slide);
    ensureTitleLength("Helix OS makes enterprise AI defensible by turning fragmented data into governed, audit-ready evidence");
    slide.addText("Helix OS", { x: M, y: 0.6, w: 1.65, h: 1.3, margin: 0, fontFace: BODY_FONT, fontSize: 1, color: C.white });
    slide.addText("Helix OS makes enterprise AI defensible by turning fragmented data into governed, audit-ready evidence", {
      x: M,
      y: 2.2,
      w: 6.4,
      h: 1.95,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 33,
      bold: true,
      color: C.ink,
      lineSpacingMultiple: 1.0,
    });
    slide.addText("Executive overview", { x: M, y: 4.58, w: 6.3, h: 0.3, margin: 0, fontFace: BODY_FONT, fontSize: 18, color: C.ink });
    slide.addText("June 2026", { x: M, y: 4.92, w: 6.3, h: 0.2, margin: 0, fontFace: BODY_FONT, fontSize: 11, color: C.grey });
    slide.addText("Built from Helix positioning collateral: context layer, FAIR lifecycle, and capability decks.", {
      x: M,
      y: 5.59,
      w: 6.35,
      h: 0.34,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 10,
      color: C.grey,
    });
    slide.addText("Helix OS", { x: M, y: 6.01, w: 6.3, h: 0.17, margin: 0, fontFace: BODY_FONT, fontSize: 10, color: C.grey });
  }

  // Status quo
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "The status quo breaks context continuity across data, governance, and compliance", { fontSize: 31 });
    addContextLine(slide, "Most AI failures are context failures: disconnected systems, manual controls, untraceable decisions.", { fontSize: 17 });
    addCalloutBox(slide, "Fragmented evidence", "Clinical, safety, quality, and finance views diverge across teams.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 1.85,
      line: C.orange,
      titleColor: C.orange,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addCalloutBox(slide, "Manual controls", "Policy and lineage checks happen late through tickets and spreadsheets.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 1.85,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 12,
    });
    addCalloutBox(slide, "Decision opacity", "Teams cannot prove who decided what, why, and with evidence.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 1.85,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addCalloutBox(slide, "Executive implication", "In regulated environments, a fluent answer without a trace is unusable.", {
      x: M,
      y: 4.18,
      w: 12.2,
      h: 1.15,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 12,
    });
    addSourceFootnote(slide, "Source: enterprise-context-layer and governed-context-whitepaper collateral.");
    addContentFooter(slide, 2);
  }

  // Cost of inefficiency
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "Inefficiency creates measurable cost in time, quality risk, and delayed action", { fontSize: 30 });
    addContextLine(slide, "Directional benchmark ranges from current-state positioning work.", { fontSize: 17 });
    addSimpleCard(slide, { x: M, y: 2.0, w: 3.9, h: 1.95, title: "Cycle-time drag", metric: "20-40%", body: "analyst effort lost to rework and context reconstruction.", accent: C.orange });
    addSimpleCard(slide, { x: 4.73, y: 2.0, w: 3.9, h: 1.95, title: "Quality risk", metric: "2-3x", body: "more reconciliation touchpoints increase human-error exposure.", accent: C.teal });
    addSimpleCard(slide, { x: 8.86, y: 2.0, w: 3.45, h: 1.95, title: "Decision latency", metric: "Weeks", body: "high-value calls wait for evidence packaging and sign-off.", accent: C.blue });
    addCalloutBox(slide, "Cost pattern", "The enterprise pays twice: first in operating drag, then in delayed strategic moves.", {
      x: M,
      y: 4.28,
      w: 12.2,
      h: 1.05,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 13,
    });
    addSourceFootnote(slide, "Source: fair-trusted-data-for-ai capstone assumptions.");
    addContentFooter(slide, 3);
  }

  // Section divider
  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 1, "Vision and solution", true);
    addSectionNote(slide, "Helix provides the governed context substrate between AI models and regulated decisions.");
  }

  // Introducing platform
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addInsightTitle(slide, "Helix is an agentic operating system for governed context, not a generic chatbot wrapper", { fontSize: 30 });
    addContextLine(slide, "The platform encodes meaning, governs access, and preserves decision memory across workflows.", { fontSize: 17 });
    addBulletList(slide, [
      "Semantic layer: domain meaning and relationships are encoded before AI reasoning.",
      "Governed assembly: data is joined with policy, lineage, and access constraints intact.",
      "Decision memory: each consequential call carries who, what, why, and evidence.",
    ], { x: M, y: 2.0, w: 6.3, maxWords: 36, fontSize: 14, step: 0.38 });
    addCalloutBox(slide, "Positioning", "Helix turns model capability into production-safe execution for regulated enterprises.", {
      x: 7.0,
      y: 2.04,
      w: 5.3,
      h: 2.3,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 11,
    });
    addSourceFootnote(slide, "Source: enterprise-context-layer positioning narrative.");
    addContentFooter(slide, 5);
  }

  // Why agentic
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addInsightTitle(slide, "Agentic execution outperforms static chat because goals are checked, routed, and verified", { fontSize: 30 });
    addContextLine(slide, "Helix follows a maker-checker discipline: the model proposes, deterministic engines decide.", { fontSize: 17 });
    addCalloutBox(slide, "Static chat pattern", "Single-turn text generation with weak policy context and no durable decision trace.", {
      x: M,
      y: 2.0,
      w: 5.85,
      h: 2.2,
      line: C.line,
      bodyFontSize: 13,
      maxWords: 13,
    });
    addCalloutBox(slide, "Helix agentic pattern", "Intent routing, multi-step orchestration, policy checks, retry loops, and auditable outputs.", {
      x: 6.45,
      y: 2.0,
      w: 5.85,
      h: 2.2,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 12,
    });
    addCalloutBox(slide, "Decision boundary", "Model prose cannot set verdicts; governed domain logic is the final decider.", {
      x: M,
      y: 4.45,
      w: 12.2,
      h: 0.95,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 12,
    });
    addSourceFootnote(slide, "Source: governed-context-whitepaper verdict-boundary pattern.");
    addContentFooter(slide, 6);
  }

  // Core value
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addInsightTitle(slide, "Core value proposition: transform siloed data into FAIR, audit-ready evidence at enterprise scale", { fontSize: 30 });
    addContextLine(slide, "Value compounds when trust controls are embedded in everyday execution.", { fontSize: 17 });
    addSimpleCard(slide, { x: M, y: 2.0, w: 3.9, h: 1.9, title: "Findable + accessible", body: "Intent-first discovery and governed provisioning compress time to insight.", accent: C.orange });
    addSimpleCard(slide, { x: 4.73, y: 2.0, w: 3.9, h: 1.9, title: "Interoperable", body: "Common semantic contracts align EHR, claims, trials, and registry evidence.", accent: C.teal });
    addSimpleCard(slide, { x: 8.86, y: 2.0, w: 3.45, h: 1.9, title: "Reusable", body: "Fit-for-purpose scoring and memory reuse prevent duplicate spend and drift.", accent: C.blue });
    addCalloutBox(slide, "Business outcome", "Teams move faster while increasing confidence in every AI-assisted decision.", {
      x: M,
      y: 4.2,
      w: 12.2,
      h: 1.1,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 11,
    });
    addSourceFootnote(slide, "Source: fair-trusted-data-for-ai lifecycle framing.");
    addContentFooter(slide, 7);
  }

  // Section architecture
  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 2, "Architecture and capabilities", true);
    addSectionNote(slide, "The lifecycle closes the loop from ingestion to trusted AI outcomes.");
  }

  // Lifecycle visual
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.blue);
    addInsightTitle(slide, "Data and evidence flow through a closed lifecycle: ingest, access, certify, then deploy", { fontSize: 30 });
    addContextLine(slide, "Unfit outputs loop back as sourcing signals instead of hidden rework.", { fontSize: 17 });
    addFlowNode(slide, M, "Decide", "Data Council ranks unmet needs and reuse before investment.", C.orange);
    addFlowNode(slide, 3.6, "Access", "Agentic Marketplace provisions policy-safe data with synthetic preview.", C.teal);
    addFlowNode(slide, 6.6, "Certify", "Quality Center applies intrinsic and fit-for-purpose verdicts.", C.blue);
    addFlowNode(slide, 9.6, "Deploy", "Trusted data feeds AI, RWE workflows, and submission artifacts.", C.green);
    addArrow(slide, 3.18, 3.32);
    addArrow(slide, 6.18, 3.32);
    addArrow(slide, 9.18, 3.32);
    addCalloutBox(slide, "Loop closure", "Failing quality checks return to sourcing decisions, preventing repeat errors.", {
      x: M,
      y: 4.86,
      w: 12.2,
      h: 0.7,
      fill: C.paper,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addSourceFootnote(slide, "Source: fair-trusted-data-for-ai and helix-data-trust deck architecture.");
    addContentFooter(slide, 9);
  }

  // Agent ecosystem
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.blue);
    addInsightTitle(slide, "Helix agent ecosystem assigns specialized roles while preserving one coordinated decision thread", { fontSize: 30 });
    addContextLine(slide, "Platform agents orchestrate specialists across policy, quality, access, and scientific workflows.", { fontSize: 17 });
    addCalloutBox(slide, "Policy and access", "Policy, access, and brokerage agents govern data use boundaries.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 2.05,
      line: C.orange,
      titleColor: C.orange,
      bodyFontSize: 13,
      maxWords: 13,
    });
    addCalloutBox(slide, "Quality and KPI", "Quality and KPI agents score readiness and prioritize remediation.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 2.05,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 12,
    });
    addCalloutBox(slide, "Scientific workflows", "Scientific agents synthesize protocol, safety, and dossier evidence.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 2.05,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 12,
    });
    addCalloutBox(slide, "Coordination layer", "Command center orchestration routes intent to the right module path.", {
      x: M,
      y: 4.3,
      w: 12.2,
      h: 1.0,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 13,
    });
    addSourceFootnote(slide, "Source: platform agent model and module routing in CLAUDE project overview.");
    addContentFooter(slide, 10);
  }

  // Technical stack
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.blue);
    addInsightTitle(slide, "Technical stack blends LLM orchestration, enterprise memory, and system federation", { fontSize: 30 });
    addContextLine(slide, "Architecture aligns model agility with governance durability.", { fontSize: 17 });
    addSimpleCard(slide, { x: M, y: 2.0, w: 3.9, h: 2.2, title: "Application and UX", body: "Next.js app-router workspaces, command center launcher, and persona modules.", accent: C.orange });
    addSimpleCard(slide, { x: 4.73, y: 2.0, w: 3.9, h: 2.2, title: "Agent and memory", body: "LiteLLM orchestration, gateway memory layer, Qdrant, Neo4j, and Postgres episodic events.", accent: C.teal });
    addSimpleCard(slide, { x: 8.86, y: 2.0, w: 3.45, h: 2.2, title: "Enterprise integration", body: "EHR, claims, trial, CRM, contracts, lineage, and observability endpoints.", accent: C.blue });
    addSourceFootnote(slide, "Source: Helix architecture docs and memory-layer redesign plan.");
    addContentFooter(slide, 11);
  }

  // Section security
  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 3, "Enterprise security and trust", true);
    addSectionNote(slide, "Trust is enforced at runtime boundaries, not added during reporting.");
  }

  // Privacy & governance
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.green);
    addInsightTitle(slide, "Data privacy and governance are embedded through tenant isolation, RBAC, and policy checks", { fontSize: 30 });
    addContextLine(slide, "Governance is part of context assembly, so unsafe actions never enter execution.", { fontSize: 17 });
    addBulletList(slide, [
      "Tenant isolation across runtime services, memory stores, and audit artifacts.",
      "Role-based access control enforced before retrieval, synthesis, and export.",
      "Zero-retention and policy guardrails for sensitive and external-model workflows.",
    ], { x: M, y: 2.0, w: 6.3, maxWords: 33, fontSize: 14, step: 0.38 });
    addCalloutBox(slide, "Operating principle", "The model can draft, but deterministic policy engines hold the verdict boundary.", {
      x: 7.0,
      y: 2.02,
      w: 5.3,
      h: 2.35,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 13,
    });
    addSourceFootnote(slide, "Source: governed-context-whitepaper and governance ontology mapping.");
    addContentFooter(slide, 13);
  }

  // Compliance certifications
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.green);
    addInsightTitle(slide, "Compliance readiness maps to enterprise control expectations and regulator-facing evidence", { fontSize: 30 });
    addContextLine(slide, "Controls align with standard trust frameworks and regulated operating patterns.", { fontSize: 17 });
    addSimpleCard(slide, { x: M, y: 2.02, w: 3.9, h: 2.28, title: "SOC 2 Type II", body: "Access control, monitoring, and change-management evidence in one audit path.", accent: C.orange });
    addSimpleCard(slide, { x: 4.73, y: 2.02, w: 3.9, h: 2.28, title: "HIPAA + privacy", body: "Protected data handling with scoped access and persistent traceability.", accent: C.teal });
    addSimpleCard(slide, { x: 8.86, y: 2.02, w: 3.45, h: 2.28, title: "GDPR and regional", body: "Purpose limitation and minimization controls by policy and contract context.", accent: C.blue });
    addSourceFootnote(slide, "Source: trust posture narrative in Helix positioning assets.");
    addContentFooter(slide, 14);
  }

  // Factuality
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.green);
    addInsightTitle(slide, "Factuality is reinforced with retrieval grounding, guardrails, and source-linked evidence", { fontSize: 30 });
    addContextLine(slide, "Every material claim is tied to governed data and citation-level provenance.", { fontSize: 17 });
    addCalloutBox(slide, "Grounded retrieval", "Responses are constrained to approved evidence domains and scoped datasets.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 2.05,
      line: C.orange,
      titleColor: C.orange,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addCalloutBox(slide, "Deterministic checks", "Domain engines validate policy and quality boundaries before publishing outputs.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 2.05,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addCalloutBox(slide, "Traceable citations", "Insights carry lineage and source references suitable for audit and review.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 2.05,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addSourceFootnote(slide, "Source: factuality controls from quality and evidence-center positioning materials.");
    addContentFooter(slide, 15);
  }

  // Section impact
  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 4, "Use cases and business impact", true);
    addSectionNote(slide, "Value is strongest where evidence latency and compliance risk are simultaneously high.");
  }

  // Use cases
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "High-value use cases span clinical evidence, audit operations, and safety intelligence", { fontSize: 30 });
    addContextLine(slide, "Each use case reuses the same governance and memory substrate.", { fontSize: 17 });
    addCalloutBox(slide, "Clinical evidence synthesis", "Shorten protocol and RWE evidence cycles with traceable, regulator-ready outputs.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 2.05,
      line: C.orange,
      titleColor: C.orange,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addCalloutBox(slide, "Automated audit trails", "Generate decision logs and lineage packs for internal and external compliance review.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 2.05,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 12,
    });
    addCalloutBox(slide, "Safety signal support", "Accelerate signal triage through governed retrieval and prioritization workflows.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 2.05,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addSourceFootnote(slide, "Source: evidence-center, safety, and quality center GTM collateral.");
    addContentFooter(slide, 17);
  }

  // Before after matrix
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "Before-vs-after comparison shows clear reductions in cycle time, rework, and compliance burden", { fontSize: 30 });
    addContextLine(slide, "Illustrative transformation baseline for enterprise planning.", { fontSize: 17 });
    slide.addShape(SHAPES.RECTANGLE, { x: M, y: 1.98, w: 12.2, h: 0.42, fill: { color: C.paper }, line: { color: C.line, width: 1 } });
    slide.addText("Metric", { x: M + 0.2, y: 2.08, w: 3.2, h: 0.2, fontFace: BODY_FONT, fontSize: 12, bold: true, color: C.ink });
    slide.addText("Before", { x: 4.5, y: 2.08, w: 2.2, h: 0.2, fontFace: BODY_FONT, fontSize: 12, bold: true, color: C.ink, align: "center" });
    slide.addText("After", { x: 7.0, y: 2.08, w: 2.2, h: 0.2, fontFace: BODY_FONT, fontSize: 12, bold: true, color: C.ink, align: "center" });
    slide.addText("Impact", { x: 9.5, y: 2.08, w: 2.5, h: 0.2, fontFace: BODY_FONT, fontSize: 12, bold: true, color: C.ink, align: "center" });
    addKpiRow(slide, 2.42, "Evidence package cycle", "15-20 days", "5-7 days", "~60% faster");
    addKpiRow(slide, 3.15, "Manual reconciliation", "High", "Moderate", "~40% less effort");
    addKpiRow(slide, 3.88, "Compliance response prep", "Ad hoc", "Template-first", "~50% faster");
    addKpiRow(slide, 4.61, "Decision provenance", "Fragmented", "Unified", "Audit-ready");
    addSourceFootnote(slide, "Source: directional benchmark assumptions from Helix positioning decks.");
    addContentFooter(slide, 18);
  }

  // ROI + lighthouse
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "ROI scales when one lighthouse workflow is deployed first, then expanded through reuse", { fontSize: 30 });
    addContextLine(slide, "Pilot economics improve when governance and memory assets are reused across modules.", { fontSize: 17 });
    addSimpleCard(slide, { x: M, y: 2.0, w: 3.9, h: 1.95, title: "Projected annual savings", metric: "$2.4M", body: "from lower manual effort and faster evidence delivery.", accent: C.orange });
    addSimpleCard(slide, { x: 4.73, y: 2.0, w: 3.9, h: 1.95, title: "Payback window", metric: "< 9 months", body: "for phased rollout with one lighthouse use case.", accent: C.teal });
    addSimpleCard(slide, { x: 8.86, y: 2.0, w: 3.45, h: 1.95, title: "Compounding benefit", metric: "High", body: "decision memory and policy assets improve subsequent workflows.", accent: C.blue });
    addCalloutBox(slide, "Recommended path", "Start with one regulated workflow, prove the boundary, then scale.", {
      x: M,
      y: 4.25,
      w: 12.2,
      h: 1.08,
      fill: C.paper,
      bodyFontSize: 15,
      maxWords: 14,
    });
    addSourceFootnote(slide, "Source: Helix ROI model and phased GTM rollout positioning.");
    addContentFooter(slide, 19);
  }

  return pres;
}

module.exports = { buildDeck };

if (require.main === module) {
  const out = "/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/positioning/helix-os-overview-exec-deck.pptx";
  buildDeck().writeFile({ fileName: out }).then(() => console.log("WROTE " + out));
}
