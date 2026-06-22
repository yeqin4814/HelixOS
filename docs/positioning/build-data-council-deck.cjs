/**
 * Data Council — 5-slide GTM overview deck.
 * Source: docs/positioning/data-council-triad-process.md + data-council-architecture.md
 * Build:  node docs/positioning/build-data-council-deck.cjs
 */
const pptxgen = require("pptxgenjs");

function addDataCouncilSlides(pres) {

const W = 13.33;
const H = 7.5;
const M = 0.7;

// Palette — verdict-boundary theme (matches the architecture diagram)
const C = {
  bg: "0B1220",        // near-black navy (dark slides)
  bgCard: "16203A",    // dark card
  light: "F8FAFC",     // light slide bg
  card: "FFFFFF",
  ink: "0F172A",       // near-black ink (on light)
  paper: "E2E8F0",     // light text (on dark)
  muted: "94A3B8",     // muted slate
  mutedDk: "64748B",
  emerald: "10B981",   // Context
  emeraldDk: "047857",
  sky: "0EA5E9",       // Intelligence
  skyDk: "0369A1",
  purple: "A855F7",    // Interface
  purpleDk: "7E22CE",
  amber: "F59E0B",     // Verdict boundary
  rose: "E11D48",      // pain
  line: "E2E8F0",
};

const HEAD = "Georgia";
const BODY = "Calibri";

const shadow = () => ({ type: "outer", color: "0F172A", blur: 9, offset: 3, angle: 135, opacity: 0.18 });

function eyebrow(slide, text, x, y, color) {
  slide.addText(text.toUpperCase(), {
    x, y, w: 8, h: 0.3, margin: 0,
    fontFace: BODY, fontSize: 12, bold: true, color, charSpacing: 3, align: "left",
  });
}

// Layer accent dot + label motif (reused on title + close)
function layerPill(slide, x, y, color, label, sub) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: 0.26, h: 0.26, fill: { color } });
  slide.addText(label, { x: x + 0.36, y: y - 0.12, w: 3.6, h: 0.3, margin: 0, fontFace: BODY, fontSize: 15, bold: true, color: C.paper });
  slide.addText(sub, { x: x + 0.36, y: y + 0.16, w: 3.6, h: 0.26, margin: 0, fontFace: BODY, fontSize: 11, color: C.muted });
}

/* ───────────────────────── Slide 1 — Title (dark) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  // left accent ribbon (visual motif: 3 stacked layer bars)
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.purple } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.sky } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.emerald } });

  eyebrow(s, "Helix OS  ·  Data Council", M, 1.0, C.muted);

  s.addText("Data strategy as an\nauditable decision engine", {
    x: M, y: 1.5, w: 9.6, h: 2.0, margin: 0,
    fontFace: HEAD, fontSize: 40, bold: true, color: C.paper, lineSpacingMultiple: 1.02,
  });

  s.addText(
    "The agentic command surface for the CDO office — every buy, reuse, and retire call returns a verdict, the dollar figure behind it, and an immutable audit trail.",
    { x: M, y: 3.7, w: 8.7, h: 1.0, margin: 0, fontFace: BODY, fontSize: 16, color: C.muted, lineSpacingMultiple: 1.1 }
  );

  // three-layer motif row
  layerPill(s, M, 5.25, C.emerald, "Context layer", "Sense — agentic sourcing + aggregation");
  layerPill(s, M + 4.2, 5.25, C.sky, "Intelligence layer", "Decide — weighting + decision framework");
  layerPill(s, M + 8.4, 5.25, C.purple, "Interface layer", "Act — generative-UI strategy workspace");

  // tagline
  s.addShape(pres.shapes.LINE, { x: M, y: 6.25, w: 12.0, h: 0, line: { color: "27324A", width: 1 } });
  s.addText([
    { text: "The model proposes. ", options: { italic: true, color: C.paper } },
    { text: "Deterministic domain code decides.", options: { italic: true, bold: true, color: C.amber } },
  ], { x: M, y: 6.45, w: 12, h: 0.5, margin: 0, fontFace: HEAD, fontSize: 18 });
}

/* ───────────────────────── Slide 2 — Why it matters (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "The problem", M, 0.55, C.rose);
  s.addText("Six-figure data decisions, made on judgment that doesn't compose", {
    x: M, y: 0.85, w: 12, h: 0.9, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  // big stat callout (left)
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 2.0, w: 3.5, h: 4.7, rectRadius: 0.08, fill: { color: C.ink }, shadow: shadow() });
  s.addText("$100Ms", { x: M + 0.05, y: 2.5, w: 3.4, h: 1.0, margin: 0, align: "center", fontFace: HEAD, fontSize: 46, bold: true, color: C.paper });
  s.addText("spent annually on external\ndata — EHR, claims, registries,\ngenomics, CRM", {
    x: M + 0.25, y: 3.6, w: 3.0, h: 1.2, margin: 0, align: "center", fontFace: BODY, fontSize: 13, color: C.muted, lineSpacingMultiple: 1.1,
  });
  s.addShape(pres.shapes.LINE, { x: M + 0.6, y: 4.95, w: 2.3, h: 0, line: { color: "334155", width: 1 } });
  s.addText("Governed by spreadsheets,\nprocurement tickets, and\ntribal knowledge.", {
    x: M + 0.25, y: 5.15, w: 3.0, h: 1.2, margin: 0, align: "center", fontFace: BODY, fontSize: 13, italic: true, color: C.paper, lineSpacingMultiple: 1.1,
  });

  // three pain cards (right)
  const pains = [
    ["Duplicate spend", "Oncology licenses a claims feed cardiovascular already holds — nobody checked the ledger."],
    ["Wrong-fit studies", "A $400k dataset is bought for a study it's structurally UNFIT for — discovered too late."],
    ["Unranked gaps", "The biggest unserved therapeutic gap goes unfunded — no one ranked it against the portfolio."],
  ];
  const px = M + 3.9, pw = 8.03;
  pains.forEach((p, i) => {
    const y = 2.0 + i * 1.18;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y, w: pw, h: 1.0, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: px, y, w: 0.1, h: 1.0, fill: { color: C.rose } });
    s.addText(p[0], { x: px + 0.35, y: y + 0.13, w: pw - 0.6, h: 0.35, margin: 0, fontFace: BODY, fontSize: 16, bold: true, color: C.ink });
    s.addText(p[1], { x: px + 0.35, y: y + 0.48, w: pw - 0.6, h: 0.45, margin: 0, fontFace: BODY, fontSize: 13, color: C.mutedDk, lineSpacingMultiple: 1.05 });
  });

  // bottom insight band
  const by = 2.0 + 3 * 1.18 + 0.08;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: by, w: pw, h: 1.06, rectRadius: 0.06, fill: { color: "FEF3C7" }, line: { color: C.amber, width: 1 } });
  s.addText([
    { text: "Generic AI copilots make it worse.  ", options: { bold: true, color: "92400E" } },
    { text: "An LLM that improvises a buy/reuse call is unauditable — and the board, finance, and regulators increasingly demand one answer: ", options: { color: "92400E" } },
    { text: "“why did this output happen?”", options: { bold: true, italic: true, color: "92400E" } },
  ], { x: px + 0.35, y: by + 0.16, w: pw - 0.7, h: 0.75, margin: 0, fontFace: BODY, fontSize: 13.5, lineSpacingMultiple: 1.08, valign: "middle" });
}

/* ───────────────────────── Slide 3 — The Triad (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "What it is", M, 0.55, C.emeraldDk);
  s.addText("One agent per question — each backed by a deterministic verdict engine", {
    x: M, y: 0.85, w: 12, h: 0.9, margin: 0, fontFace: HEAD, fontSize: 26, bold: true, color: C.ink,
  });

  const cards = [
    { tag: "“Thrift”", name: "Portfolio Auditor", color: C.emerald, dk: C.emeraldDk,
      q: "Are we about to pay for data we already own?",
      eng: "auditDataRequest()", verdict: "INTERCEPT / PROCEED", out: "+ avoidable spend ($)" },
    { tag: "“Quality”", name: "FFP Intake", color: C.sky, dk: C.skyDk,
      q: "Is this dataset fit for this use case?",
      eng: "/quality calculateFitScore()", verdict: "FIT / CONDITIONAL / UNFIT", out: "+ gap drivers" },
    { tag: "“Foresight”", name: "TA Alignment", color: C.purple, dk: C.purpleDk,
      q: "Where are our most urgent data gaps?",
      eng: "analyzeTaCoverage() · UNI", verdict: "RANKED UNMET-NEED BOARD", out: "+ 3 strategic feeds" },
  ];
  const cw = 3.71, gap = 0.4, cx0 = M, cy = 1.95, ch = 3.5;
  cards.forEach((c, i) => {
    const x = cx0 + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: cy, w: cw, h: ch, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: cy, w: cw, h: 0.14, fill: { color: c.color } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.32, y: cy + 0.42, w: 0.5, h: 0.5, fill: { color: c.color } });
    s.addText(String(i + 1), { x: x + 0.32, y: cy + 0.42, w: 0.5, h: 0.5, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 20, bold: true, color: "FFFFFF" });
    s.addText(c.name, { x: x + 1.0, y: cy + 0.42, w: cw - 1.2, h: 0.35, margin: 0, fontFace: BODY, fontSize: 17, bold: true, color: C.ink });
    s.addText(c.tag, { x: x + 1.0, y: cy + 0.76, w: cw - 1.2, h: 0.28, margin: 0, fontFace: BODY, fontSize: 12.5, italic: true, color: c.dk });

    s.addText(c.q, { x: x + 0.32, y: cy + 1.2, w: cw - 0.6, h: 0.7, margin: 0, fontFace: BODY, fontSize: 14, italic: true, color: C.ink, lineSpacingMultiple: 1.05 });

    s.addText("DETERMINISTIC ENGINE", { x: x + 0.32, y: cy + 1.95, w: cw - 0.6, h: 0.22, margin: 0, fontFace: BODY, fontSize: 9.5, bold: true, charSpacing: 2, color: C.mutedDk });
    s.addText(c.eng, { x: x + 0.32, y: cy + 2.17, w: cw - 0.6, h: 0.28, margin: 0, fontFace: "Consolas", fontSize: 12.5, color: c.dk });

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.32, y: cy + 2.55, w: cw - 0.64, h: 0.55, rectRadius: 0.05, fill: { color: "F1F5F9" } });
    s.addText(c.verdict, { x: x + 0.4, y: cy + 2.6, w: cw - 0.8, h: 0.28, margin: 0, fontFace: BODY, fontSize: 12, bold: true, color: C.ink });
    s.addText(c.out, { x: x + 0.4, y: cy + 2.86, w: cw - 0.8, h: 0.24, margin: 0, fontFace: BODY, fontSize: 11, color: C.mutedDk });
  });

  // fusion band
  const fy = cy + ch + 0.32;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: fy, w: 11.93, h: 1.05, rectRadius: 0.06, fill: { color: C.ink }, shadow: shadow() });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: fy, w: 0.12, h: 1.05, fill: { color: C.amber } });
  s.addText([
    { text: "Data Strategy Cockpit", options: { bold: true, color: C.amber } },
    { text: "  fuses all three verdicts + ROI per unmet need into one ranked board — ", options: { color: C.paper } },
    { text: "no new scoring, just each engine's output carried forward (drift-guarded).", options: { italic: true, color: C.muted } },
  ], { x: M + 0.4, y: fy + 0.18, w: 11.4, h: 0.7, margin: 0, fontFace: BODY, fontSize: 14.5, lineSpacingMultiple: 1.05, valign: "middle" });
}

/* ───────────────────────── Slide 4 — Three-layer architecture (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "How it works", M, 0.55, C.skyDk);
  s.addText("Built as three layers — sense, decide, act", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  const lx = M, lw = 9.05, lh = 1.45;
  const layers = [
    { n: "③", title: "Agentic Interface Layer", sub: "Act — generative-UI data portfolio strategy workspace",
      color: C.purple, chips: ["Intent launcher", "Pure keyword routing", "SSE phase stream", "Strategy Cockpit"], y: 1.7 },
    { n: "②", title: "Intelligence Layer", sub: "Decide — weighting algorithm + decision framework (pure, tested)",
      color: C.sky, chips: ["computeUnmetNeedIndex()", "bandUnmetNeed()", "auditDataRequest()", "buildDataStrategyBoard()"], y: 3.85 },
    { n: "①", title: "Context Layer", sub: "Sense — agentic sourcing + aggregation at TA / brand / use-case level",
      color: C.emerald, chips: ["Fit-for-Purpose", "Usage + ROI", "Demand feedback", "Forecasted needs"], y: 5.3 },
  ];
  // Intelligence sits at 3.85? Recompute: stack with small gaps. Interface top y=1.7, then boundary, then intelligence, then context.
  // Override y positions for clean stack:
  layers[0].y = 1.7;          // Interface
  const boundaryY = 1.7 + lh + 0.12; // verdict boundary divider
  layers[1].y = boundaryY + 0.5;     // Intelligence
  layers[2].y = layers[1].y + lh + 0.12; // Context

  layers.forEach((L) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx, y: L.y, w: lw, h: lh, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: lx, y: L.y, w: 0.7, h: lh, fill: { color: L.color } });
    s.addText(L.n, { x: lx, y: L.y, w: 0.7, h: lh, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 24, bold: true, color: "FFFFFF" });
    s.addText(L.title, { x: lx + 0.95, y: L.y + 0.18, w: lw - 1.2, h: 0.34, margin: 0, fontFace: BODY, fontSize: 17, bold: true, color: C.ink });
    s.addText(L.sub, { x: lx + 0.95, y: L.y + 0.54, w: lw - 1.2, h: 0.3, margin: 0, fontFace: BODY, fontSize: 12.5, color: C.mutedDk });
    // chips
    let chx = lx + 0.95;
    const chy = L.y + 0.92;
    L.chips.forEach((ch) => {
      const cwid = 0.2 + ch.length * 0.072;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: chx, y: chy, w: cwid, h: 0.34, rectRadius: 0.04, fill: { color: "F1F5F9" }, line: { color: C.line, width: 0.75 } });
      s.addText(ch, { x: chx, y: chy, w: cwid, h: 0.34, margin: 0, align: "center", valign: "middle", fontFace: "Consolas", fontSize: 9.5, color: L.color === C.emerald ? C.emeraldDk : L.color === C.sky ? C.skyDk : C.purpleDk });
      chx += cwid + 0.12;
    });
  });

  // verdict boundary divider
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx, y: boundaryY, w: lw, h: 0.4, rectRadius: 0.04, fill: { color: "FEF3C7" }, line: { color: C.amber, width: 1 } });
  s.addText("⟐  VERDICT BOUNDARY  ·  engines decide — agent + UI only narrate / render", {
    x: lx, y: boundaryY, w: lw, h: 0.4, margin: 0, align: "center", valign: "middle", fontFace: BODY, fontSize: 11.5, bold: true, charSpacing: 1, color: "92400E",
  });

  // right rail: flow arrow + takeaway
  const rx = lx + lw + 0.5, rw = 12.13 - lw - 0.5 + 0.0;
  s.addText("SIGNAL FLOWS UP", { x: rx, y: 1.7, w: rw, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 2, color: C.mutedDk });
  const flow = [
    ["Sense", "Four feeds aggregate to a per-need grain", C.emerald],
    ["Decide", "One algorithm ranks, one framework bands", C.sky],
    ["Act", "Agent streams the verdict to the cockpit", C.purple],
  ];
  flow.forEach((f, i) => {
    const y = 2.15 + i * 1.25;
    s.addShape(pres.shapes.OVAL, { x: rx, y, w: 0.34, h: 0.34, fill: { color: f[2] } });
    s.addText(f[0], { x: rx + 0.5, y: y - 0.05, w: rw - 0.5, h: 0.3, margin: 0, fontFace: BODY, fontSize: 15, bold: true, color: C.ink });
    s.addText(f[1], { x: rx + 0.5, y: y + 0.28, w: rw - 0.5, h: 0.6, margin: 0, fontFace: BODY, fontSize: 12, color: C.mutedDk, lineSpacingMultiple: 1.05 });
    if (i < 2) s.addShape(pres.shapes.LINE, { x: rx + 0.17, y: y + 0.4, w: 0, h: 0.8, line: { color: "CBD5E1", width: 1.5, dashType: "dash" } });
  });
}

/* ───────────────────────── Slide 5 — Business impact / close (dark) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.purple } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.sky } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.emerald } });

  eyebrow(s, "Business impact", M, 0.55, C.amber);
  s.addText("Auditable by construction", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 30, bold: true, color: C.paper,
  });

  const rows = [
    ["Avoided duplicate spend", "Auditor intercepts overlapping buys (≥0.80 schema match) before procurement.", C.emerald],
    ["Fewer failed studies", "FFP blocks UNFIT data before it enters a study — gap drivers spelled out.", C.sky],
    ["Smarter investment", "Budget flows to the highest-UNI gap, not the loudest team.", C.purple],
    ["Defensible to the board", "Every decision is a pure function + immutable trace — zero extra docs.", C.amber],
  ];
  const colW = 5.76, rowH = 1.18, gx = 0.4;
  rows.forEach((r, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = M + col * (colW + gx);
    const y = 1.75 + row * (rowH + 0.3);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: colW, h: rowH, rectRadius: 0.06, fill: { color: C.bgCard } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.1, h: rowH, fill: { color: r[2] } });
    s.addText(r[0], { x: x + 0.35, y: y + 0.16, w: colW - 0.6, h: 0.35, margin: 0, fontFace: BODY, fontSize: 16, bold: true, color: C.paper });
    s.addText(r[1], { x: x + 0.35, y: y + 0.52, w: colW - 0.6, h: 0.55, margin: 0, fontFace: BODY, fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.05 });
  });

  // differentiator chips
  const chy = 1.75 + 2 * (rowH + 0.3) + 0.05;
  s.addText("THE DIFFERENTIATOR", { x: M, y: chy, w: 12, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 2, color: C.muted });
  const chips = ["Composability over cloning", "Verdict boundary = auditability", "Open by extension (OCP)"];
  let cx = M;
  chips.forEach((ch) => {
    const cwid = 0.5 + ch.length * 0.092;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: chy + 0.34, w: cwid, h: 0.44, rectRadius: 0.06, fill: { color: "16203A" }, line: { color: "2A3654", width: 1 } });
    s.addText(ch, { x: cx, y: chy + 0.34, w: cwid, h: 0.44, margin: 0, align: "center", valign: "middle", fontFace: BODY, fontSize: 12.5, bold: true, color: C.paper });
    cx += cwid + 0.3;
  });

  // closing pitch
  s.addShape(pres.shapes.LINE, { x: M, y: 6.4, w: 12, h: 0, line: { color: "27324A", width: 1 } });
  s.addText([
    { text: "Every buy, reuse, and retire call carries a dollar figure and a defensible reason — ", options: { italic: true, color: C.paper } },
    { text: "spreadsheet guesswork becomes an agent-narrated decision engine.", options: { italic: true, bold: true, color: C.amber } },
  ], { x: M, y: 6.52, w: 12, h: 0.6, margin: 0, fontFace: HEAD, fontSize: 15, lineSpacingMultiple: 1.03 });
}

}

module.exports = { addDataCouncilSlides };

if (require.main === module) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.title = "Data Council — Agentic Data Portfolio Strategy";
  addDataCouncilSlides(pres);
  pres.writeFile({ fileName: "docs/positioning/data-council-overview-deck.pptx" }).then((f) => console.log("WROTE", f));
}
