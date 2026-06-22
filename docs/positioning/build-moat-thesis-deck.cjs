/**
 * Application-Layer Moat — internal strategy deck (11 slides).
 * Source: docs/superpowers/specs/2026-06-15-application-layer-moat-thesis-design.md
 *         docs/superpowers/specs/2026-06-15-patent-invention-disclosures-P1-P3.md
 * Audience: internal (strategy / eng leadership / founders).
 * Build:  node docs/positioning/build-moat-thesis-deck.cjs
 */
const pptxgen = require("pptxgenjs");

function addMoatSlides(pres) {

const W = 13.33;
const H = 7.5;
const M = 0.7;

// Palette — three moat layers map to the verdict-boundary theme colors.
const C = {
  bg: "0B1220",
  bgCard: "16203A",
  light: "F8FAFC",
  card: "FFFFFF",
  ink: "0F172A",
  paper: "E2E8F0",
  muted: "94A3B8",
  mutedDk: "64748B",
  emerald: "10B981",   // Layer 1 — Semantic
  emeraldDk: "047857",
  sky: "0EA5E9",        // Layer 2 — Governed assembly
  skyDk: "0369A1",
  purple: "A855F7",     // Layer 3 — Decision memory
  purpleDk: "7E22CE",
  amber: "F59E0B",      // tailwind / the key insight
  rose: "E11D48",       // threat / what is NOT a moat
  line: "E2E8F0",
};

const HEAD = "Georgia";
const BODY = "Calibri";

const shadow = () => ({ type: "outer", color: "0F172A", blur: 9, offset: 3, angle: 135, opacity: 0.18 });

function eyebrow(slide, text, x, y, color) {
  slide.addText(text.toUpperCase(), {
    x, y, w: 10, h: 0.3, margin: 0,
    fontFace: BODY, fontSize: 12, bold: true, color, charSpacing: 3, align: "left",
  });
}

function layerPill(slide, x, y, color, label, sub) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: 0.26, h: 0.26, fill: { color } });
  slide.addText(label, { x: x + 0.36, y: y - 0.12, w: 3.7, h: 0.3, margin: 0, fontFace: BODY, fontSize: 15, bold: true, color: C.paper });
  slide.addText(sub, { x: x + 0.36, y: y + 0.16, w: 3.7, h: 0.26, margin: 0, fontFace: BODY, fontSize: 11, color: C.muted });
}

function pageNum(slide, n) {
  slide.addText(String(n).padStart(2, "0"), {
    x: W - 1.0, y: H - 0.5, w: 0.6, h: 0.3, margin: 0, align: "right",
    fontFace: BODY, fontSize: 10, color: C.mutedDk,
  });
}

/* ───────── Slide 1 — Title (dark) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  // three stacked layer bars (visual motif)
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.emerald } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.sky } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.purple } });

  eyebrow(s, "Helix OS  ·  Strategy  ·  Internal", M, 1.0, C.muted);

  s.addText("Where our moat lives when\nthe models get strong", {
    x: M, y: 1.5, w: 11.6, h: 1.9, margin: 0,
    fontFace: HEAD, fontSize: 40, bold: true, color: C.paper, lineSpacingMultiple: 1.02,
  });

  s.addText(
    "Foundational models keep getting better at reasoning. They do not get better at being allowed — and able to trust — the context they reason over inside a regulated pharma. That gap is our moat.",
    { x: M, y: 3.55, w: 10.6, h: 1.1, margin: 0, fontFace: BODY, fontSize: 16, color: C.muted, lineSpacingMultiple: 1.12 }
  );

  layerPill(s, M, 5.2, C.emerald, "Semantic layer", "what the data MEANS");
  layerPill(s, M + 4.2, 5.2, C.sky, "Governed assembly", "context we're allowed to trust");
  layerPill(s, M + 8.4, 5.2, C.purple, "Decision memory", "how this org connects dots");

  s.addShape(pres.shapes.LINE, { x: M, y: 6.2, w: 12.0, h: 0, line: { color: "27324A", width: 1 } });
  s.addText([
    { text: "The moat is the ", options: { italic: true, color: C.paper } },
    { text: "governed context substrate", options: { italic: true, bold: true, color: C.amber } },
    { text: " — and it gets stronger as the models do.", options: { italic: true, color: C.paper } },
  ], { x: M, y: 6.42, w: 12, h: 0.5, margin: 0, fontFace: HEAD, fontSize: 18 });
}

/* ───────── Slide 2 — The threat (light) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "The threat we are defending against", M, 0.55, C.rose);
  s.addText("Two attackers, one hard constraint", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  const cards = [
    ["A", "The model vendor goes vertical", "OpenAI / Anthropic / Google ship pharma connectors + long context and try to eat the CDO workflow from above.", C.rose],
    ["B", "An incumbent bolts on AI", "Veeva / Palantir / Collibra wire strong agents onto an existing catalog install base and out-distribute us on accounts.", C.skyDk],
  ];
  const cw = 5.85, gap = 0.33;
  cards.forEach((c, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.85, w: cw, h: 2.7, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.OVAL, { x: x + 0.4, y: 2.25, w: 0.7, h: 0.7, fill: { color: c[3] } });
    s.addText(c[0], { x: x + 0.4, y: 2.32, w: 0.7, h: 0.56, margin: 0, align: "center", fontFace: HEAD, fontSize: 26, bold: true, color: "FFFFFF" });
    s.addText(c[1], { x: x + 1.35, y: 2.3, w: cw - 1.7, h: 0.7, margin: 0, fontFace: BODY, fontSize: 18, bold: true, color: C.ink, lineSpacingMultiple: 1.0 });
    s.addText(c[2], { x: x + 0.45, y: 3.25, w: cw - 0.9, h: 1.1, margin: 0, fontFace: BODY, fontSize: 13.5, color: C.mutedDk, lineSpacingMultiple: 1.12 });
  });

  // constraint band
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 4.95, w: cw * 2 + gap, h: 1.7, rectRadius: 0.07, fill: { color: C.ink }, shadow: shadow() });
  s.addText("AND we are pre-deployment", { x: M + 0.5, y: 5.2, w: 11, h: 0.4, margin: 0, fontFace: BODY, fontSize: 13, bold: true, color: C.amber, charSpacing: 1 });
  s.addText(
    "No accumulated production data yet. So the moat cannot be \u201cwe have the data.\u201d It has to be domain depth we can show today, plus a credible, hard-to-copy path that compounds the moment real decisions start flowing.",
    { x: M + 0.5, y: 5.6, w: 11, h: 1.0, margin: 0, fontFace: BODY, fontSize: 14.5, color: C.paper, lineSpacingMultiple: 1.15 }
  );
  pageNum(s, 2);
}

/* ───────── Slide 3 — What is NOT a moat (light) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "Be honest first", M, 0.55, C.rose);
  s.addText("Three tempting answers that are not moats", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  const dead = [
    ["Better agents / better prompts", "Exactly what a stronger model erodes. Loses to threat A."],
    ["More features / broader suite", "Exactly what Veeva & Palantir out-distribute us on. Loses to threat B."],
    ["\u201cWe have the data\u201d", "We don\u2019t yet \u2014 we\u2019re pre-deployment. Not available as a moat today."],
  ];
  const rw = 11.93;
  dead.forEach((d, i) => {
    const y = 1.95 + i * 1.18;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: rw, h: 1.0, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: M, y, w: 0.1, h: 1.0, fill: { color: C.rose } });
    // crossed-out marker
    s.addText("\u2715", { x: M + 0.32, y: y + 0.27, w: 0.5, h: 0.5, margin: 0, align: "center", fontFace: BODY, fontSize: 24, bold: true, color: C.rose });
    s.addText(d[0], { x: M + 1.0, y: y + 0.15, w: rw - 1.3, h: 0.4, margin: 0, fontFace: BODY, fontSize: 17, bold: true, color: C.ink });
    s.addText(d[1], { x: M + 1.0, y: y + 0.55, w: rw - 1.3, h: 0.4, margin: 0, fontFace: BODY, fontSize: 13.5, color: C.mutedDk });
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.7, w: rw, h: 0.95, rectRadius: 0.06, fill: { color: "FEF3C7" }, line: { color: C.amber, width: 1 } });
  s.addText([
    { text: "So the moat must live ", options: { color: "92400E" } },
    { text: "between the model and the pharma\u2019s messy reality", options: { bold: true, color: "92400E" } },
    { text: " \u2014 the part that is neither a model capability nor a generic catalog feature.", options: { color: "92400E" } },
  ], { x: M + 0.4, y: 5.85, w: rw - 0.8, h: 0.65, margin: 0, fontFace: BODY, fontSize: 14.5, valign: "middle", lineSpacingMultiple: 1.05 });
  pageNum(s, 3);
}

/* ───────── Slide 4 — The thesis: 3-layer interlock (dark) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  eyebrow(s, "The thesis", M, 0.55, C.amber);
  s.addText("Governed context orchestration", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 30, bold: true, color: C.paper,
  });
  s.addText("We assemble relevant context from fragmented systems and enable decisions that are infeasible while context stays siloed. Three interlocking layers \u2014 remove any one and the moat collapses.", {
    x: M, y: 1.55, w: 12.0, h: 0.85, margin: 0, fontFace: BODY, fontSize: 14.5, color: C.muted, lineSpacingMultiple: 1.12,
  });

  const layers = [
    [C.emerald, "1", "Semantic layer", "EASL + OMOP", "Knows what a cohort, fit-for-purpose, reuse-right, or signal MEANS \u2014 and how entities relate."],
    [C.sky, "2", "Governed assembly", "permission \u00b7 lineage \u00b7 masking \u00b7 audit", "Connects siloed systems with governance intact \u2192 decision-grade, compliant context."],
    [C.purple, "3", "Decision memory", "provenance-keyed graph", "Every cross-system decision recorded WITH its context \u2192 the org\u2019s private \u201chow we connect dots.\u201d"],
  ];
  const cw = 3.83, gap = 0.32;
  layers.forEach((l, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.65, w: cw, h: 3.05, rectRadius: 0.07, fill: { color: C.bgCard }, line: { color: "27324A", width: 1 } });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 2.65, w: cw, h: 0.12, fill: { color: l[0] } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.35, y: 3.0, w: 0.62, h: 0.62, fill: { color: l[0] } });
    s.addText(l[1], { x: x + 0.35, y: 3.06, w: 0.62, h: 0.5, margin: 0, align: "center", fontFace: HEAD, fontSize: 24, bold: true, color: "0B1220" });
    s.addText(l[2], { x: x + 1.1, y: 3.02, w: cw - 1.3, h: 0.6, margin: 0, fontFace: BODY, fontSize: 16, bold: true, color: C.paper, lineSpacingMultiple: 0.95 });
    s.addText(l[3].toUpperCase(), { x: x + 0.35, y: 3.85, w: cw - 0.6, h: 0.3, margin: 0, fontFace: BODY, fontSize: 9.5, bold: true, color: l[0], charSpacing: 1 });
    s.addText(l[4], { x: x + 0.35, y: 4.2, w: cw - 0.65, h: 1.35, margin: 0, fontFace: BODY, fontSize: 13, color: C.muted, lineSpacingMultiple: 1.12 });
  });

  // interlock arrows row
  s.addText("\u21bb  the three reinforce each other \u2014 pull one out and it collapses", {
    x: M, y: 5.95, w: 12, h: 0.35, margin: 0, align: "center", fontFace: BODY, fontSize: 12, italic: true, color: C.mutedDk,
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 6.4, w: 11.93, h: 0.62, rectRadius: 0.06, fill: { color: "16203A" }, line: { color: C.amber, width: 1 } });
  s.addText([
    { text: "The agent isn\u2019t the product. ", options: { bold: true, color: C.amber } },
    { text: "The connected context it can act on is.", options: { color: C.paper } },
  ], { x: M + 0.4, y: 6.4, w: 11.1, h: 0.62, margin: 0, valign: "middle", fontFace: HEAD, fontSize: 15 });
  pageNum(s, 4);
}

/* ───────── Slide 5 — Tailwind (light), the key insight ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "Why this is the right bet", M, 0.55, C.emeraldDk);
  s.addText("Model progress is a tailwind, not a headwind", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  // left: the claim
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.95, w: 5.5, h: 4.7, rectRadius: 0.08, fill: { color: C.emeraldDk }, shadow: shadow() });
  s.addText("A stronger model with\nungoverned, un-assembled,\nun-remembered context\nis still blind", {
    x: M + 0.45, y: 2.55, w: 4.6, h: 1.9, margin: 0, fontFace: HEAD, fontSize: 23, bold: true, color: "FFFFFF", lineSpacingMultiple: 1.05,
  });
  s.addShape(pres.shapes.LINE, { x: M + 0.45, y: 4.75, w: 4.6, h: 0, line: { color: "34D399", width: 1 } });
  s.addText("\u2026and still un-shippable in a GxP workflow. Our value is the substrate it reasons over \u2014 so every model improvement raises the value of the cage, not the obsolescence of the cage-maker.", {
    x: M + 0.45, y: 4.95, w: 4.6, h: 1.5, margin: 0, fontFace: BODY, fontSize: 13.5, color: "D1FAE5", lineSpacingMultiple: 1.15,
  });

  // right: before/after
  const rx = M + 5.95, rw = 5.98;
  s.addText("THE RARE PROPERTY WE WANT", { x: rx, y: 1.95, w: rw, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, color: C.mutedDk, charSpacing: 2 });
  const rows = [
    ["Most app-layer products", "model gets stronger \u2192 you get more replaceable", C.rose],
    ["Helix governed substrate", "model gets stronger \u2192 you get more valuable", C.emeraldDk],
  ];
  rows.forEach((r, i) => {
    const y = 2.4 + i * 1.35;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: rx, y, w: rw, h: 1.15, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: rx, y, w: 0.1, h: 1.15, fill: { color: r[2] } });
    s.addText(r[0], { x: rx + 0.35, y: y + 0.16, w: rw - 0.6, h: 0.4, margin: 0, fontFace: BODY, fontSize: 16, bold: true, color: C.ink });
    s.addText(r[1], { x: rx + 0.35, y: y + 0.58, w: rw - 0.6, h: 0.45, margin: 0, fontFace: BODY, fontSize: 13.5, color: C.mutedDk });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: rx, y: 5.2, w: rw, h: 1.45, rectRadius: 0.06, fill: { color: "ECFDF5" }, line: { color: C.emerald, width: 1 } });
  s.addText("Reframed: the better foundational models get, the more every enterprise needs a trustworthy, auditable cage around them. We sell the cage.", {
    x: rx + 0.4, y: 5.4, w: rw - 0.8, h: 1.1, margin: 0, fontFace: BODY, fontSize: 14, color: "065F46", valign: "middle", lineSpacingMultiple: 1.15,
  });
  pageNum(s, 5);
}

/* ───────── Slide 6 — Why it beats A and B (light) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "The defensibility argument", M, 0.55, C.skyDk);
  s.addText("Why the interlock beats both attackers", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  const cols = [
    ["A", "vs. the model vendor going vertical", "They ship horizontal capability \u2014 connectors + long context. They will not (philosophically, and for liability) ship per-customer governed assembly, reproducible verdict boundaries, and an org\u2019s private decision graph. We sell governed, audited, org-specific judgment.", C.rose],
    ["B", "vs. the incumbent bolting on AI", "Palantir has ontology but not governed assembly tuned to pharma decision semantics. Veeva / Collibra have catalogs but not the deterministic decision kernel or the cross-system decision memory. Each owns one layer \u2014 the moat is the interlock.", C.skyDk],
  ];
  const cw = 5.85, gap = 0.33;
  cols.forEach((c, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.9, w: cw, h: 4.0, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.9, w: cw, h: 0.12, fill: { color: c[3] } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.4, y: 2.3, w: 0.7, h: 0.7, fill: { color: c[3] } });
    s.addText(c[0], { x: x + 0.4, y: 2.37, w: 0.7, h: 0.56, margin: 0, align: "center", fontFace: HEAD, fontSize: 26, bold: true, color: "FFFFFF" });
    s.addText(c[1], { x: x + 1.3, y: 2.38, w: cw - 1.6, h: 0.6, margin: 0, fontFace: BODY, fontSize: 16.5, bold: true, color: C.ink, lineSpacingMultiple: 1.0 });
    s.addText(c[2], { x: x + 0.45, y: 3.25, w: cw - 0.9, h: 2.5, margin: 0, fontFace: BODY, fontSize: 13.5, color: C.mutedDk, lineSpacingMultiple: 1.18 });
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 6.1, w: cw * 2 + gap, h: 0.62, rectRadius: 0.06, fill: { color: C.ink } });
  s.addText([
    { text: "They each have one layer.  ", options: { color: C.paper } },
    { text: "We have the interlock \u2014 and the interlock is the moat.", options: { bold: true, color: C.amber } },
  ], { x: M + 0.4, y: 6.1, w: cw * 2 + gap - 0.8, h: 0.62, margin: 0, valign: "middle", fontFace: HEAD, fontSize: 15 });
  pageNum(s, 6);
}

/* ───────── Slide 7 — Compounding curve (light) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "How it compounds", M, 0.55, C.purpleDk);
  s.addText("Depth now \u2192 network effect later", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  const phases = [
    ["PRE-DEPLOYMENT  (today)", "Win on layers 1 + 2 depth", "Encoded pharma decision semantics + governed assembly templates. Buildable now and demonstrable without a single customer\u2019s data.", C.emeraldDk, "ECFDF5", "065F46"],
    ["POST-DEPLOYMENT", "Layer 3 becomes a data network effect", "Every recorded decision (with provenance) is something no competitor or model can reconstruct \u2014 they\u2019d need our customers\u2019 decision history. Switching cost rises with every call.", C.purpleDk, "F5F3FF", "5B21B6"],
  ];
  const cw = 5.85, gap = 0.33;
  phases.forEach((p, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: cw, h: 3.5, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.95, w: 0.1, h: 3.5, fill: { color: p[3] } });
    s.addText(p[0], { x: x + 0.4, y: 2.25, w: cw - 0.7, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, color: p[3], charSpacing: 1.5 });
    s.addText(p[1], { x: x + 0.4, y: 2.6, w: cw - 0.7, h: 0.8, margin: 0, fontFace: HEAD, fontSize: 19, bold: true, color: C.ink, lineSpacingMultiple: 1.0 });
    s.addText(p[2], { x: x + 0.4, y: 3.55, w: cw - 0.75, h: 1.7, margin: 0, fontFace: BODY, fontSize: 13.5, color: C.mutedDk, lineSpacingMultiple: 1.18 });
  });

  // arrow between
  s.addText("\u2192", { x: M + cw - 0.05, y: 3.35, w: gap + 0.1, h: 0.6, margin: 0, align: "center", fontFace: BODY, fontSize: 30, bold: true, color: C.mutedDk });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.7, w: cw * 2 + gap, h: 0.95, rectRadius: 0.06, fill: { color: "FEF3C7" }, line: { color: C.amber, width: 1 } });
  s.addText([
    { text: "The seed already exists. ", options: { bold: true, color: "92400E" } },
    { text: "Data Council\u2019s verdict engines, disposition ledgers, and audit queue are layer-3 in embryo \u2014 we productize and certify what we\u2019ve shipped.", options: { color: "92400E" } },
  ], { x: M + 0.4, y: 5.85, w: cw * 2 + gap - 0.8, h: 0.65, margin: 0, valign: "middle", fontFace: BODY, fontSize: 14.5, lineSpacingMultiple: 1.05 });
  pageNum(s, 7);
}

/* ───────── Slide 8 — Ranked bets (light) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "What we build", M, 0.55, C.skyDk);
  s.addText("Five bets, sequenced by defensibility-per-effort", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
  });

  const bets = [
    ["B1", "Reproducible Decision Records", "Every agentic decision \u2192 a signed, replayable record. The spine + patent anchor.", "2,3", C.amber, true],
    ["B2", "Regulated Decision Kernel", "Versioned, certifiable deterministic engines, separate from UI/model.", "1", C.emerald, false],
    ["B3", "Decision-Memory Graph", "The accruing org-specific \u201chow we connect dots\u201d graph.", "3", C.purple, false],
    ["B4", "Governed Context Envelope", "Permission/lineage/masking that mechanically constrains agent output.", "2", C.sky, false],
    ["B5", "Bring-Your-Own-Agent runtime", "Customers\u2019 / vendors\u2019 agents run through our governed layer.", "2,3", C.mutedDk, false],
  ];
  const rw = 11.93;
  bets.forEach((b, i) => {
    const y = 1.85 + i * 0.95;
    const hi = b[5];
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: rw, h: 0.82, rectRadius: 0.05, fill: { color: hi ? "FFFBEB" : C.card }, line: { color: hi ? C.amber : C.line, width: hi ? 1.5 : 1 }, shadow: shadow() });
    s.addShape(pres.shapes.OVAL, { x: M + 0.22, y: y + 0.16, w: 0.5, h: 0.5, fill: { color: b[4] } });
    s.addText(b[0], { x: M + 0.22, y: y + 0.21, w: 0.5, h: 0.4, margin: 0, align: "center", fontFace: HEAD, fontSize: 15, bold: true, color: "FFFFFF" });
    s.addText(b[1], { x: M + 0.95, y: y + 0.12, w: 4.0, h: 0.58, margin: 0, fontFace: BODY, fontSize: 15, bold: true, color: C.ink, valign: "middle", lineSpacingMultiple: 0.95 });
    s.addText(b[2], { x: M + 5.05, y: y + 0.1, w: 5.7, h: 0.62, margin: 0, fontFace: BODY, fontSize: 12, color: C.mutedDk, valign: "middle", lineSpacingMultiple: 1.05 });
    s.addText([{ text: "layer ", options: { color: C.mutedDk } }, { text: b[3], options: { bold: true, color: b[4] } }], { x: M + 10.85, y: y + 0.12, w: 0.95, h: 0.58, margin: 0, fontFace: BODY, fontSize: 11, align: "right", valign: "middle" });
  });

  s.addText("Sequence: B1 + B2 first (mostly built, demoable now, patent-bearing) \u2192 B3 compounds \u2192 B4 deepens \u2192 B5 turns \u201cthey\u2019ll build it themselves\u201d into a distribution channel.", {
    x: M, y: 6.72, w: rw, h: 0.5, margin: 0, fontFace: BODY, fontSize: 12, italic: true, color: C.mutedDk, lineSpacingMultiple: 1.05,
  });
  pageNum(s, 8);
}

/* ───────── Slide 9 — Patent map (light) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "What we protect", M, 0.55, C.purpleDk);
  s.addText("Patent map \u2014 file P1\u2013P3 first", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  const pats = [
    ["P1", "Schema-fingerprint reuse interception", "Strong", C.emerald],
    ["P2", "Provenance-constrained generative output (verdict boundary)", "Strong", C.emerald],
    ["P3", "Governed context envelope", "Med\u2013Strong", C.sky],
    ["P4", "Provenance-keyed decision-memory graph", "Medium", C.purple],
    ["P5", "Demand-weighted sourcing prioritization (UNI)", "Medium", C.amber],
    ["P6", "Cross-domain fit-for-purpose hard gates", "Medium", C.amber],
  ];
  const colW = 5.85, gap = 0.33;
  pats.forEach((p, i) => {
    const col = i < 3 ? 0 : 1;
    const row = i % 3;
    const x = M + col * (colW + gap);
    const y = 1.9 + row * 1.05;
    const strong = p[2] === "Strong";
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: colW, h: 0.92, rectRadius: 0.05, fill: { color: strong ? "ECFDF5" : C.card }, line: { color: strong ? C.emerald : C.line, width: strong ? 1.5 : 1 }, shadow: shadow() });
    s.addText(p[0], { x: x + 0.25, y: y + 0.2, w: 0.7, h: 0.5, margin: 0, fontFace: HEAD, fontSize: 19, bold: true, color: p[3] });
    s.addText(p[1], { x: x + 1.05, y: y + 0.1, w: colW - 2.2, h: 0.72, margin: 0, fontFace: BODY, fontSize: 12.5, bold: true, color: C.ink, valign: "middle", lineSpacingMultiple: 1.0 });
    s.addText(p[2], { x: x + colW - 1.15, y: y + 0.1, w: 1.0, h: 0.72, margin: 0, fontFace: BODY, fontSize: 10.5, bold: true, color: strong ? C.emeraldDk : C.mutedDk, align: "right", valign: "middle" });
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.35, w: colW * 2 + gap, h: 1.3, rectRadius: 0.06, fill: { color: C.ink }, shadow: shadow() });
  s.addText([
    { text: "Honest framing:  ", options: { bold: true, color: C.amber } },
    { text: "US software claims face \u00a7101 abstract-idea scrutiny. We claim the specific technical methods (reproducibility, governed integration, constrained generative output) and keep the numeric constants as trade secret. Anchor candidate: the P2+P3+P4 combination. No public disclosure of methods until provisionals are filed.", options: { color: C.paper } },
  ], { x: M + 0.45, y: 5.5, w: colW * 2 + gap - 0.9, h: 1.0, margin: 0, valign: "middle", fontFace: BODY, fontSize: 13, lineSpacingMultiple: 1.15 });
  pageNum(s, 9);
}

/* ───────── Slide 10 — What it means for the roadmap (light) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "So what do we do", M, 0.55, C.emeraldDk);
  s.addText("The takeaways", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  const takes = [
    ["Data Council is the seed of the moat, not a feature set", "The verdict engines, disposition ledgers, and audit queue we already shipped ARE layers 2\u20133 in embryo. B1+B2 productize and certify them.", C.emerald],
    ["B1 (Reproducible Decision Records) is the highest-leverage next slice", "It is the patent anchor (P2), the compliance differentiator vs both threats, and the seed of the layer-3 network effect \u2014 all at once.", C.amber],
    ["Nothing here requires customer data to start", "The moat is buildable from domain depth today and compounds the moment real decisions start flowing.", C.sky],
  ];
  const rw = 11.93;
  takes.forEach((t, i) => {
    const y = 1.95 + i * 1.5;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: rw, h: 1.32, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.OVAL, { x: M + 0.35, y: y + 0.38, w: 0.56, h: 0.56, fill: { color: t[2] } });
    s.addText(String(i + 1), { x: M + 0.35, y: y + 0.43, w: 0.56, h: 0.46, margin: 0, align: "center", fontFace: HEAD, fontSize: 22, bold: true, color: "FFFFFF" });
    s.addText(t[0], { x: M + 1.15, y: y + 0.22, w: rw - 1.5, h: 0.5, margin: 0, fontFace: BODY, fontSize: 16.5, bold: true, color: C.ink });
    s.addText(t[1], { x: M + 1.15, y: y + 0.7, w: rw - 1.5, h: 0.55, margin: 0, fontFace: BODY, fontSize: 13.5, color: C.mutedDk, lineSpacingMultiple: 1.1 });
  });
  pageNum(s, 10);
}

/* ───────── Slide 11 — Close (dark) ───────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.emerald } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.sky } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.purple } });

  eyebrow(s, "The one-line thesis", M, 1.2, C.muted);
  s.addText([
    { text: "The trusted ", options: { color: C.paper } },
    { text: "governed context substrate", options: { color: C.amber, bold: true } },
    { text: " that makes AI safe for regulated pharma decisions \u2014 compounding into a proprietary decision ledger.", options: { color: C.paper } },
  ], { x: M, y: 1.7, w: 11.6, h: 2.2, margin: 0, fontFace: HEAD, fontSize: 32, bold: true, lineSpacingMultiple: 1.08 });

  s.addShape(pres.shapes.LINE, { x: M, y: 4.5, w: 12.0, h: 0, line: { color: "27324A", width: 1 } });

  // next steps
  s.addText("NEXT", { x: M, y: 4.8, w: 4, h: 0.3, margin: 0, fontFace: BODY, fontSize: 12, bold: true, color: C.muted, charSpacing: 3 });
  const next = [
    ["Build", "Turn B1 (Reproducible Decision Records) into an implementation plan."],
    ["Protect", "Take P1\u2013P3 disclosures to patent counsel before any public demo of the methods."],
  ];
  next.forEach((n, i) => {
    const x = M + i * 6.0;
    s.addText(n[0], { x, y: 5.2, w: 5.6, h: 0.4, margin: 0, fontFace: HEAD, fontSize: 18, bold: true, color: i === 0 ? C.emerald : C.purple });
    s.addText(n[1], { x, y: 5.65, w: 5.6, h: 0.9, margin: 0, fontFace: BODY, fontSize: 13.5, color: C.muted, lineSpacingMultiple: 1.12 });
  });

  s.addText("Full detail: docs/superpowers/specs/2026-06-15-application-layer-moat-thesis-design.md", {
    x: M, y: 6.85, w: 12, h: 0.3, margin: 0, fontFace: BODY, fontSize: 10, italic: true, color: C.mutedDk,
  });
}

}

if (require.main === module) {
  const pres = new pptxgen();
  pres.defineLayout({ name: "WIDE", width: 13.33, height: 7.5 });
  pres.layout = "WIDE";
  pres.author = "Helix OS";
  pres.title = "Application-Layer Moat — Internal Strategy";
  addMoatSlides(pres);
  const out = require("path").join(__dirname, "moat-thesis-deck.pptx");
  pres.writeFile({ fileName: out }).then(() => console.log("WROTE " + out));
}

module.exports = { addMoatSlides };
