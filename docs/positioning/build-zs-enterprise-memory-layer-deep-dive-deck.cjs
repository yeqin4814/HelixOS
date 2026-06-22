/**
 * Helix OS enterprise memory layer deep-dive deck (ZS style).
 * Build:
 *   node docs/positioning/build-zs-enterprise-memory-layer-deep-dive-deck.cjs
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

function addTile(slide, opts) {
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
      x: opts.x + 0.2,
      y: opts.y + 0.2,
      w: opts.w - 0.4,
      h: 0.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 14,
      bold: true,
      color: opts.titleColor || C.ink,
      align: "center",
    });
  }

  if (opts.metric) {
    slide.addText(opts.metric, {
      x: opts.x + 0.2,
      y: opts.y + 0.56,
      w: opts.w - 0.4,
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
      y: opts.metric ? opts.y + 1.2 : opts.y + 0.58,
      w: opts.w - 0.4,
      h: opts.metric ? 0.75 : opts.h - 0.72,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 12,
      color: C.grey,
      align: "center",
      valign: "mid",
    });
  }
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

function addMatrixHeader(slide, x, text, color) {
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y: 2.02,
    w: 2.85,
    h: 0.38,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(text, {
    x,
    y: 2.1,
    w: 2.85,
    h: 0.2,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 11,
    bold: true,
    color: C.white,
    align: "center",
  });
}

function addMatrixCell(slide, x, y, text) {
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y,
    w: 2.85,
    h: 0.74,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addText(text, {
    x: x + 0.12,
    y: y + 0.12,
    w: 2.6,
    h: 0.48,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 10.5,
    color: C.ink,
    align: "left",
    valign: "mid",
  });
}

function buildDeck() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.company = "Helix OS";
  pres.subject = "Enterprise memory layer deep dive";
  pres.title = "Helix enterprise memory layer deep dive";
  pres.lang = "en-US";

  // 1 Cover
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addTitleLayoutArt(slide);
    ensureTitleLength("The enterprise memory layer turns agentic AI into a governed, auditable operating system");

    slide.addText("Helix OS", {
      x: M,
      y: 0.6,
      w: 1.65,
      h: 1.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 1,
      color: C.white,
    });
    slide.addText("The enterprise memory layer turns agentic AI into a governed, auditable operating system", {
      x: M,
      y: 2.22,
      w: 6.45,
      h: 1.95,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 33,
      bold: true,
      color: C.ink,
      lineSpacingMultiple: 1.0,
    });
    slide.addText("Enterprise memory layer deep dive", {
      x: M,
      y: 4.58,
      w: 6.3,
      h: 0.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 18,
      color: C.ink,
    });
    slide.addText("June 2026", {
      x: M,
      y: 4.92,
      w: 6.3,
      h: 0.2,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 11,
      color: C.grey,
    });
    slide.addText("Architecture scope: typed gateway, three-store topology, and phased migration.", {
      x: M,
      y: 5.59,
      w: 6.3,
      h: 0.34,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 10,
      color: C.grey,
    });
    slide.addText("Helix OS", {
      x: M,
      y: 6.01,
      w: 6.3,
      h: 0.17,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 10,
      color: C.grey,
    });
  }

  // 2 Why now
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "Direct unified-brain coupling blocks production-grade controls and enterprise trust", { fontSize: 30 });
    addContextLine(slide, "The redesign separates memory concerns into explicit contracts, stores, and audit paths.", { fontSize: 17 });

    addCalloutBox(slide, "Endpoint ambiguity", "Fallback localhost endpoints are operationally fragile in production.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 1.85,
      line: C.orange,
      titleColor: C.orange,
      bodyFontSize: 13,
      maxWords: 8,
    });
    addCalloutBox(slide, "Contract ambiguity", "Tool paths were not versioned as first-class memory interfaces.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 1.85,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 9,
    });
    addCalloutBox(slide, "Governance gap", "Policy and tenant scoping lived inside retrieval code paths.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 1.85,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addCalloutBox(slide, "Executive implication", "Without typed memory boundaries, AI output quality cannot be defended at review time.", {
      x: M,
      y: 4.18,
      w: 12.2,
      h: 1.15,
      fill: C.paper,
      bodyFontSize: 14,
      maxWords: 14,
    });
    addSourceFootnote(slide, "Source: docs/specs/agent-memory-layer.md and redesign plan (2026-06-21).");
    addContentFooter(slide, 2);
  }

  // 3 Section divider
  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 1, "Architecture and stack", true);
    slide.addText("The design isolates semantic, relational, and episodic memory into one governed gateway.", {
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

  // 4 Topology
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addInsightTitle(slide, "The memory gateway coordinates three specialized stores through one tenant-scoped API", { fontSize: 30 });
    addContextLine(slide, "Qdrant handles semantic recall, Neo4j handles relationships, PostgreSQL+pgvector handles episodic memory.", { fontSize: 16 });

    addTile(slide, {
      x: M,
      y: 2.1,
      w: 2.95,
      h: 2.35,
      title: "Qdrant",
      body: "Semantic vectors and hybrid search with tenant payload filters.",
      accent: C.orange,
    });
    addTile(slide, {
      x: 3.7,
      y: 2.1,
      w: 2.95,
      h: 2.35,
      title: "Neo4j",
      body: "Evidence, finding, and policy paths with bounded traversal depth.",
      accent: C.teal,
    });
    addTile(slide, {
      x: 7.1,
      y: 2.1,
      w: 2.95,
      h: 2.35,
      title: "PostgreSQL+pgvector",
      body: "Decisions, events, embeddings, and gateway audit records.",
      accent: C.blue,
    });
    addTile(slide, {
      x: 10.4,
      y: 2.1,
      w: 1.9,
      h: 2.35,
      title: "Turso",
      body: "Short-term checkpoints for session continuity.",
      accent: C.green,
    });

    addCalloutBox(slide, "Gateway role", "One contract enforces tenant scope, policy filters, idempotency, and observability.", {
      x: M,
      y: 4.75,
      w: 12.2,
      h: 0.82,
      fill: C.paper,
      bodyFontSize: 13,
      maxWords: 12,
    });
    addSourceFootnote(slide, "Source: docs/specs/agent-memory-layer.md target architecture and store responsibilities.");
    addContentFooter(slide, 4);
  }

  // 5 Gateway contract
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addInsightTitle(slide, "A typed gateway contract standardizes memory behavior across every agent", { fontSize: 30 });
    addContextLine(slide, "The interface makes migration, testing, and policy enforcement explicit.", { fontSize: 17 });

    addTile(slide, {
      x: M,
      y: 2.0,
      w: 5.9,
      h: 3.45,
      title: "Required methods",
      body: "upsertMemoryNode\nsearchMemory\ntraverseMemory\nrecordDecision\ngetStats",
      accent: C.teal,
      fill: C.paper,
    });
    addCalloutBox(slide, "Tenant boundary", "Every request must carry tenantId before routing to any store.", {
      x: 6.8,
      y: 2.0,
      w: 5.45,
      h: 1.05,
      line: C.orange,
      titleColor: C.orange,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addCalloutBox(slide, "Write safety", "Idempotency keys and dual-write mode prevent silent data drift.", {
      x: 6.8,
      y: 3.2,
      w: 5.45,
      h: 1.05,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addCalloutBox(slide, "Read safety", "Policy filters apply before semantic or graph retrieval execution.", {
      x: 6.8,
      y: 4.4,
      w: 5.45,
      h: 1.05,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addSourceFootnote(slide, "Source: packages/core/agents/src/memory/types.ts and gateway contract tests.");
    addContentFooter(slide, 5);
  }

  // 6 Data model and SQL
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.blue);
    addInsightTitle(slide, "PostgreSQL+pgvector anchors durable episodic memory and auditable decisions", { fontSize: 30 });
    addContextLine(slide, "The schema stores content, metadata, vector embeddings, and gateway-call audit traces.", { fontSize: 17 });

    addTile(slide, {
      x: M,
      y: 2.02,
      w: 5.85,
      h: 3.45,
      title: "Core tables",
      body: "memory_events\nmemory_gateway_audit\nagent-scoped indexes\nembedding ivfflat index",
      accent: C.blue,
      fill: C.paper,
    });
    addCalloutBox(slide, "Embedding column", "vector(1536) keeps semantic state close to episodic decisions.", {
      x: 6.75,
      y: 2.02,
      w: 5.5,
      h: 1.0,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addCalloutBox(slide, "Tenant indexing", "(tenant_id, agent_id) indexing preserves isolation and query efficiency.", {
      x: 6.75,
      y: 3.18,
      w: 5.5,
      h: 1.0,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 10,
    });
    addCalloutBox(slide, "Audit trace", "Every gateway call records input summary, output summary, and latency.", {
      x: 6.75,
      y: 4.34,
      w: 5.5,
      h: 1.0,
      line: C.orange,
      titleColor: C.orange,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addSourceFootnote(slide, "Source: scripts/db/migrations/20260621_agent_memory_layer.sql.");
    addContentFooter(slide, 6);
  }

  // 7 Section divider
  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 2, "Migration and rollout", true);
    slide.addText("The plan de-risks change through compatibility, dual-write, and measured cutover.", {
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

  // 8 Migration phases
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "Phased migration reduces operational risk while preserving production continuity", { fontSize: 30 });
    addContextLine(slide, "Legacy compatibility stays in place until gateway-first reads are validated.", { fontSize: 17 });

    addTile(slide, {
      x: M,
      y: 2.1,
      w: 2.78,
      h: 2.45,
      title: "Phase 0",
      body: "Isolate unified-brain behind compatibility adapter and add runtime guardrails.",
      accent: C.orange,
    });
    addTile(slide, {
      x: 3.6,
      y: 2.1,
      w: 2.78,
      h: 2.45,
      title: "Phase 1",
      body: "Enable dual-write so decisions persist to legacy and PostgreSQL paths.",
      accent: C.teal,
    });
    addTile(slide, {
      x: 6.6,
      y: 2.1,
      w: 2.78,
      h: 2.45,
      title: "Phase 2",
      body: "Cut reads to gateway orchestration across semantic, graph, and episodic stores.",
      accent: C.blue,
    });
    addTile(slide, {
      x: 9.6,
      y: 2.1,
      w: 2.72,
      h: 2.45,
      title: "Phase 3",
      body: "Remove direct unified-brain dependency after sustained stable operations.",
      accent: C.green,
    });

    addArrow(slide, 3.18, 3.34);
    addArrow(slide, 6.18, 3.34);
    addArrow(slide, 9.18, 3.34);

    addSourceFootnote(slide, "Source: docs/specs/agent-memory-layer.md deprecation plan.");
    addContentFooter(slide, 8);
  }

  // 9 Verification evidence
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.orange);
    addInsightTitle(slide, "Verification gates prove migration readiness before gateway-first operation", { fontSize: 30 });
    addContextLine(slide, "Focused tests and type-check confirm contract stability across migrated paths.", { fontSize: 17 });

    addTile(slide, {
      x: M,
      y: 2.02,
      w: 3.9,
      h: 2.0,
      title: "Test status",
      metric: "27/27",
      body: "Targeted memory and semantic tests passed in the latest run.",
      accent: C.teal,
    });
    addTile(slide, {
      x: 4.73,
      y: 2.02,
      w: 3.9,
      h: 2.0,
      title: "Type safety",
      metric: "PASS",
      body: "Full TypeScript type-check passed after gateway migration changes.",
      accent: C.blue,
    });
    addTile(slide, {
      x: 8.86,
      y: 2.02,
      w: 3.45,
      h: 2.0,
      title: "Import hygiene",
      metric: "0",
      body: "Direct semantic imports of unified-brain remain in semantic entry paths.",
      accent: C.orange,
    });

    addCalloutBox(slide, "Operational gate", "Keep dual-write active until canary workflows sustain stability and latency targets.", {
      x: M,
      y: 4.34,
      w: 12.2,
      h: 1.02,
      fill: C.paper,
      bodyFontSize: 14,
      maxWords: 13,
    });
    addSourceFootnote(slide, "Source: vitest + build:type-check verification run from 2026-06-21.");
    addContentFooter(slide, 9);
  }

  // 10 Differentiation matrix
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.blue);
    addInsightTitle(slide, "Helix memory architecture differentiates by combining governance, retrieval depth, and auditability", { fontSize: 29 });
    addContextLine(slide, "The moat is a governed memory substrate, not a single model.", { fontSize: 16 });

    addMatrixHeader(slide, M, "Dimension", C.ink);
    addMatrixHeader(slide, 3.45, "Basic RAG stack", C.grey);
    addMatrixHeader(slide, 6.4, "Vector + graph only", C.teal);
    addMatrixHeader(slide, 9.35, "Helix memory layer", C.blue);

    addMatrixCell(slide, M, 2.45, "Tenant-scoped contract");
    addMatrixCell(slide, 3.45, 2.45, "Partial");
    addMatrixCell(slide, 6.4, 2.45, "Variable");
    addMatrixCell(slide, 9.35, 2.45, "Enforced by gateway");

    addMatrixCell(slide, M, 3.24, "Decision audit trail");
    addMatrixCell(slide, 3.45, 3.24, "Limited");
    addMatrixCell(slide, 6.4, 3.24, "Often externalized");
    addMatrixCell(slide, 9.35, 3.24, "Native in PostgreSQL");

    addMatrixCell(slide, M, 4.03, "Hybrid memory retrieval");
    addMatrixCell(slide, 3.45, 4.03, "Vector-only");
    addMatrixCell(slide, 6.4, 4.03, "Vector plus graph");
    addMatrixCell(slide, 9.35, 4.03, "Vector, graph, episodic");

    addMatrixCell(slide, M, 4.82, "Migration safety");
    addMatrixCell(slide, 3.45, 4.82, "Big-bang cutover");
    addMatrixCell(slide, 6.4, 4.82, "Store-level cutover");
    addMatrixCell(slide, 9.35, 4.82, "Dual-write to gateway-first");

    addSourceFootnote(slide, "Source: architecture spec synthesis for enterprise memory-layer positioning.");
    addContentFooter(slide, 10);
  }

  // 11 Business value
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.green);
    addInsightTitle(slide, "The memory layer creates compounding enterprise value across speed, trust, and reuse", { fontSize: 30 });
    addContextLine(slide, "Benefits appear in both operating performance and governance readiness.", { fontSize: 17 });

    addCalloutBox(slide, "Faster decisions", "Shared episodic memory reduces repeated context reconstruction.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 1.85,
      line: C.green,
      titleColor: C.green,
      bodyFontSize: 13,
      maxWords: 8,
    });
    addCalloutBox(slide, "Lower risk", "Gateway policy gates and immutable audit records strengthen compliance posture.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 1.85,
      line: C.teal,
      titleColor: C.teal,
      bodyFontSize: 13,
      maxWords: 11,
    });
    addCalloutBox(slide, "Higher reuse", "Decisions and evidence become reusable assets, not one-time artifacts.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 1.85,
      line: C.blue,
      titleColor: C.blue,
      bodyFontSize: 13,
      maxWords: 10,
    });

    addCalloutBox(slide, "Strategic takeaway", "Helix extends from model orchestration into a durable enterprise memory moat.", {
      x: M,
      y: 4.2,
      w: 12.2,
      h: 1.15,
      fill: C.paper,
      bodyFontSize: 14,
      maxWords: 12,
    });
    addSourceFootnote(slide, "Source: redesign plan and agent-memory-layer specification narrative.");
    addContentFooter(slide, 11);
  }

  // 12 Closing
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTopAccent(slide, C.teal);
    addTitleLayoutArt(slide);
    addInsightTitle(slide, "Next decision: approve gateway-first canary expansion after dual-write stability gates", {
      y: 2.34,
      w: 6.2,
      h: 1.0,
      fontSize: 31,
    });
    addContextLine(slide, "Recommended canary sequence: Evidence agent, Safety agent, then cross-workflow rollout.", {
      y: 4.22,
      w: 6.0,
      fontSize: 17,
    });
    addSourceFootnote(slide, "Source: docs/specs/agent-memory-layer.md immediate next steps and canary plan.");
    addContentFooter(slide, 12);
  }

  return pres;
}

module.exports = { buildDeck };

if (require.main === module) {
  const out = "/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/positioning/helix-enterprise-memory-layer-deep-dive-deck.pptx";
  buildDeck().writeFile({ fileName: out }).then(() => console.log("WROTE " + out));
}
