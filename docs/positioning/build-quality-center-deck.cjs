/**
 * Quality Center — 5-slide GTM overview deck.
 * Source: .planning/milestones/M8-QUALITY-CENTER-HOLISTIC-PLAN.md + the shipped M8 build
 *   (lib/domain/quality/{kernel,intrinsic-quality-service,fit-score-service,quality-status-service,regulatory-registry}.ts,
 *    lib/agents/quality/*, app/quality/page.tsx, components/features/quality/*).
 * Build:  node docs/positioning/build-quality-center-deck.cjs
 */
const pptxgen = require("pptxgenjs");

function addQualityCenterSlides(pres) {

const W = 13.33;
const H = 7.5;
const M = 0.7;

// Palette — indigo/slate "quality" theme + tier + traffic-light status accents
const C = {
  bg: "0E1430",        // deep indigo-slate (dark slides)
  bgCard: "1A2249",    // dark card
  light: "F7F8FC",     // light slide bg
  card: "FFFFFF",
  ink: "0F1430",       // near-black indigo ink (on light)
  paper: "EEF1FB",     // light text (on dark)
  muted: "9AA3C7",     // muted indigo-grey
  mutedDk: "5A6390",
  indigo: "4F46E5",    // primary / brand
  indigoDk: "4338CA",
  sky: "0EA5E9",       // Tier 1 — intrinsic quality
  skyDk: "0369A1",
  violet: "8B5CF6",    // Tier 2 — fit-for-purpose
  violetDk: "6D28D9",
  amber: "D97706",     // regulatory gate / verdict boundary
  amberDk: "B45309",
  pass: "10B981",      // status: pass
  warn: "F59E0B",      // status: warn
  fail: "F43F5E",      // status: fail
  rose: "E11D48",      // pain
  line: "E2E6F2",
};

const HEAD = "Georgia";
const BODY = "Calibri";

const shadow = () => ({ type: "outer", color: "0F1430", blur: 9, offset: 3, angle: 135, opacity: 0.16 });

function eyebrow(slide, text, x, y, color) {
  slide.addText(text.toUpperCase(), {
    x, y, w: 9, h: 0.3, margin: 0,
    fontFace: BODY, fontSize: 12, bold: true, color, charSpacing: 3, align: "left",
  });
}

function tierPill(slide, x, y, color, label, sub) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: 0.26, h: 0.26, fill: { color } });
  slide.addText(label, { x: x + 0.36, y: y - 0.12, w: 3.5, h: 0.3, margin: 0, fontFace: BODY, fontSize: 14, bold: true, color: C.paper });
  slide.addText(sub, { x: x + 0.36, y: y + 0.17, w: 3.5, h: 0.26, margin: 0, fontFace: BODY, fontSize: 10.5, color: C.muted });
}

/* ───────────────────────── Slide 1 — Title (dark) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  // left accent ribbon — pass/warn/fail status bars (the verdict motif)
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.pass } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.warn } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.fail } });

  eyebrow(s, "Helix OS  ·  Quality Center", M, 1.0, C.muted);

  s.addText("Data quality you can\ndefend to a regulator", {
    x: M, y: 1.5, w: 11.0, h: 2.0, margin: 0,
    fontFace: HEAD, fontSize: 40, bold: true, color: C.paper, lineSpacingMultiple: 1.02,
  });

  s.addText(
    "Two tiers, one verdict: an intrinsic quality index for the data itself, a fit-for-purpose score for each use case — each a deterministic, reproducible decision with an immutable trace.",
    { x: M, y: 3.7, w: 9.0, h: 1.0, margin: 0, fontFace: BODY, fontSize: 16, color: C.muted, lineSpacingMultiple: 1.12 }
  );

  // two-tier motif row
  tierPill(s, M, 5.25, C.sky, "Tier 1 — Intrinsic", "Is the data sound on its own terms?");
  tierPill(s, M + 4.5, 5.25, C.violet, "Tier 2 — Fit-for-Purpose", "Is it fit for THIS use case?");
  tierPill(s, M + 9.0, 5.25, C.amber, "Regulatory gate", "Defensible by construction");

  s.addShape(pres.shapes.LINE, { x: M, y: 6.25, w: 12.0, h: 0, line: { color: "27305A", width: 1 } });
  s.addText([
    { text: "The model proposes a score. ", options: { italic: true, color: C.paper } },
    { text: "Deterministic domain code decides the verdict.", options: { italic: true, bold: true, color: C.amber } },
  ], { x: M, y: 6.45, w: 12, h: 0.5, margin: 0, fontFace: HEAD, fontSize: 18 });
}

/* ───────────────────────── Slide 2 — The problem (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "The problem", M, 0.55, C.rose);
  s.addText("\u201cQuality: 82%\u201d \u2014 one fuzzy number nobody can defend", {
    x: M, y: 0.85, w: 12, h: 0.9, margin: 0, fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
  });

  // big stat callout (left)
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 2.0, w: 3.5, h: 4.7, rectRadius: 0.08, fill: { color: C.ink }, shadow: shadow() });
  s.addText("82%", { x: M + 0.05, y: 2.5, w: 3.4, h: 1.0, margin: 0, align: "center", fontFace: HEAD, fontSize: 46, bold: true, color: C.paper });
  s.addText("a single blended score \u2014\nbut fit for what? sound\non which dimensions?", {
    x: M + 0.25, y: 3.6, w: 3.0, h: 1.2, margin: 0, align: "center", fontFace: BODY, fontSize: 13, color: C.muted, lineSpacingMultiple: 1.1,
  });
  s.addShape(pres.shapes.LINE, { x: M + 0.6, y: 4.95, w: 2.3, h: 0, line: { color: "2C3556", width: 1 } });
  s.addText("An auditor asks \u201cwhy?\u201d \u2014\nand the number has no\nreproducible derivation.", {
    x: M + 0.25, y: 5.15, w: 3.0, h: 1.2, margin: 0, align: "center", fontFace: BODY, fontSize: 13, italic: true, color: C.paper, lineSpacingMultiple: 1.1,
  });

  // three pain cards (right)
  const pains = [
    ["One number, two questions", "A blended score conflates \u201cis the data sound?\u201d with \u201cis it fit for this study?\u201d \u2014 two different decisions."],
    ["Unmeasured scored as zero", "Dimensions that were never assessed get counted as failures, dragging the score down and hiding real gaps."],
    ["Not defensible to a regulator", "No deterministic derivation and no regulatory hard gate, so a submission-blocking dataset can still read \u201cgreen.\u201d"],
  ];
  const px = M + 3.9, pw = 8.03;
  pains.forEach((p, i) => {
    const y = 2.0 + i * 1.18;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y, w: pw, h: 1.0, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: px, y, w: 0.1, h: 1.0, fill: { color: C.rose } });
    s.addText(p[0], { x: px + 0.35, y: y + 0.13, w: pw - 0.6, h: 0.35, margin: 0, fontFace: BODY, fontSize: 16, bold: true, color: C.ink });
    s.addText(p[1], { x: px + 0.35, y: y + 0.48, w: pw - 0.6, h: 0.45, margin: 0, fontFace: BODY, fontSize: 13, color: C.mutedDk, lineSpacingMultiple: 1.05 });
  });

  const by = 2.0 + 3 * 1.18 + 0.08;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: by, w: pw, h: 1.06, rectRadius: 0.06, fill: { color: "FEF3C7" }, line: { color: C.amber, width: 1 } });
  s.addText([
    { text: "The stakes are regulatory.  ", options: { bold: true, color: "92400E" } },
    { text: "An RWE submission rejected for an undefended data-quality claim costs months \u2014 the score has to carry its own evidence.", options: { color: "92400E" } },
  ], { x: px + 0.35, y: by + 0.16, w: pw - 0.7, h: 0.75, margin: 0, fontFace: BODY, fontSize: 13.5, lineSpacingMultiple: 1.08, valign: "middle" });
}

/* ───────────────────────── Slide 3 — The two-tier model (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "How it works", M, 0.55, C.indigoDk);
  s.addText("Two tiers, then a deterministic verdict", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
  });

  // two tier cards
  const tiers = [
    { tag: "TIER 1", name: "Intrinsic Quality Index", color: C.sky, dk: C.skyDk,
      lead: "Is the data sound on its own terms? Averaged over the dimensions actually measured \u2014 never the ones that weren't.",
      points: ["9 intrinsic dimensions (timeliness, completeness\u2026)", "Unmeasured \u2260 zero \u2014 returns \u201cnot assessed\u201d", "Domain-weighted by source (EHR / claims / CRM)"] },
    { tag: "TIER 2", name: "Fit-for-Purpose Score", color: C.violet, dk: C.violetDk,
      lead: "Is it fit for THIS use case? Scores CDE coverage, longitudinality, granularity, and bias against the study's needs.",
      points: ["Per-use-case, not a global label", "Regulatory hard gate (FDA-RWE / EMA / SOP)", "Gate failure \u2192 UNFIT, with the reason named"] },
  ];
  const cw = 5.66, gap = 0.4, cy = 1.9, ch = 2.95;
  tiers.forEach((t, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: cy, w: cw, h: ch, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: cy, w: cw, h: 0.16, fill: { color: t.color } });
    s.addText(t.tag, { x: x + 0.34, y: cy + 0.34, w: cw - 0.6, h: 0.26, margin: 0, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 2, color: t.dk });
    s.addText(t.name, { x: x + 0.34, y: cy + 0.62, w: cw - 0.6, h: 0.4, margin: 0, fontFace: HEAD, fontSize: 21, bold: true, color: C.ink });
    s.addText(t.lead, { x: x + 0.34, y: cy + 1.12, w: cw - 0.64, h: 0.75, margin: 0, fontFace: BODY, fontSize: 12.5, color: C.mutedDk, lineSpacingMultiple: 1.05 });
    const pts = t.points.map((p, j) => ({
      text: p,
      options: { bullet: { code: "2022" }, color: C.ink, fontSize: 12, breakLine: j < t.points.length - 1, paraSpaceAfter: 5 },
    }));
    s.addText(pts, { x: x + 0.34, y: cy + 1.95, w: cw - 0.64, h: 0.9, margin: 0, fontFace: BODY, valign: "top" });
  });

  // verdict boundary band
  const vy = cy + ch + 0.3;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: vy, w: 11.93, h: 1.5, rectRadius: 0.06, fill: { color: C.ink }, shadow: shadow() });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: vy, w: 0.12, h: 1.5, fill: { color: C.amber } });
  s.addText([
    { text: "THE VERDICT BOUNDARY", options: { bold: true, color: C.amber, charSpacing: 1.5, breakLine: true } },
    { text: "The agent (the maker) proposes a score; deterministic domain code (the checker) bands it into a verdict \u2014 ", options: { color: C.paper } },
    { text: "pass / warn / fail", options: { bold: true, color: C.paper } },
    { text: " \u2014 and never reads the verdict from model prose. Same inputs, same verdict, every time, with an immutable trace.", options: { color: C.muted } },
  ], { x: M + 0.45, y: vy + 0.2, w: 8.0, h: 1.1, margin: 0, fontFace: BODY, fontSize: 13.5, lineSpacingMultiple: 1.1, valign: "middle" });

  // status chips
  const sx = M + 8.7;
  [["PASS", C.pass, "\u2265 80"], ["WARN", C.warn, "\u2265 60"], ["FAIL", C.fail, "< 60"]].forEach((b, i) => {
    const y = vy + 0.22 + i * 0.36;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx, y, w: 2.9, h: 0.3, rectRadius: 0.04, fill: { color: b[1] } });
    s.addText(b[0], { x: sx + 0.12, y, w: 1.4, h: 0.3, margin: 0, valign: "middle", fontFace: BODY, fontSize: 11, bold: true, color: "FFFFFF" });
    s.addText("score " + b[2], { x: sx + 1.4, y, w: 1.4, h: 0.3, margin: 0, valign: "middle", align: "right", fontFace: BODY, fontSize: 10.5, color: "FFFFFF" });
  });
}

/* ───────────────────────── Slide 4 — The Quality Agent in action (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "In the workspace", M, 0.55, C.violetDk);
  s.addText("Ask the Quality Agent: \u201cwhat should I fix today?\u201d", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 26, bold: true, color: C.ink,
  });

  // left: the streamed triage verdict card
  const lx = M, lw = 6.0, ly = 1.9, lh = 4.55;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx, y: ly, w: lw, h: lh, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
  // verdict header
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx + 0.3, y: ly + 0.3, w: 1.5, h: 0.5, rectRadius: 0.05, fill: { color: C.warn } });
  s.addText("WARN", { x: lx + 0.3, y: ly + 0.3, w: 1.5, h: 0.5, margin: 0, align: "center", valign: "middle", fontFace: BODY, fontSize: 14, bold: true, color: "FFFFFF" });
  s.addText("Trust Index  71/100", { x: lx + 1.95, y: ly + 0.3, w: lw - 2.2, h: 0.5, margin: 0, valign: "middle", fontFace: BODY, fontSize: 16, bold: true, color: C.ink });
  s.addText("DAILY TRIAGE \u00b7 5 PRIORITIZED FINDINGS", { x: lx + 0.32, y: ly + 0.92, w: lw - 0.6, h: 0.24, margin: 0, fontFace: BODY, fontSize: 9.5, bold: true, charSpacing: 1.5, color: C.mutedDk });
  const findings = [
    [C.fail, "Critical", "Oncology EHR completeness 78% < 85% \u2014 blocking an RWE submission."],
    [C.warn, "High", "Claims 36h > 24h lag \u2014 freezing 12 downstream cohorts."],
    [C.warn, "High", "CRM trust \u22126 pts on schema drift."],
    [C.amber, "Elevated", "FAERS dedup backlog 41 / 7-day aging."],
    [C.sky, "Watch", "9 datasets below 90% audit-ready."],
  ];
  findings.forEach((f, i) => {
    const y = ly + 1.25 + i * 0.62;
    s.addShape(pres.shapes.OVAL, { x: lx + 0.34, y: y + 0.06, w: 0.16, h: 0.16, fill: { color: f[0] } });
    s.addText(f[1], { x: lx + 0.6, y: y - 0.02, w: 1.1, h: 0.3, margin: 0, fontFace: BODY, fontSize: 12, bold: true, color: f[0] });
    s.addText(f[2], { x: lx + 1.55, y: y - 0.02, w: lw - 1.85, h: 0.55, margin: 0, fontFace: BODY, fontSize: 11.5, color: C.ink, lineSpacingMultiple: 1.0 });
  });

  // right: how the agent works
  const rx = lx + lw + 0.45, rw = 11.93 - lw - 0.45;
  s.addText("HOW THE AGENT RESPONDS", { x: rx, y: 1.9, w: rw, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 2, color: C.mutedDk });

  // streamed phases
  const phases = ["Intake", "Classifying", "Gathering evidence", "Synthesizing", "Verdict"];
  s.addText("Streams its work, phase by phase:", { x: rx, y: 2.25, w: rw, h: 0.3, margin: 0, fontFace: BODY, fontSize: 13, bold: true, color: C.ink });
  let chx = rx;
  phases.forEach((p, i) => {
    const cwid = 0.26 + p.length * 0.082;
    const last = i === phases.length - 1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: chx, y: 2.6, w: cwid, h: 0.36, rectRadius: 0.05, fill: { color: last ? C.indigo : "EEF0FA" }, line: { color: last ? C.indigo : C.line, width: 1 } });
    s.addText(p, { x: chx, y: 2.6, w: cwid, h: 0.36, margin: 0, align: "center", valign: "middle", fontFace: BODY, fontSize: 10.5, bold: last, color: last ? "FFFFFF" : C.mutedDk });
    chx += cwid + 0.14;
    if (chx > rx + rw - 1.0 && i < phases.length - 1) { chx = rx; }
  });

  // three intents + pulse
  const feats = [
    ["Three intents", "Measure a dataset \u00b7 Assess fit for a use case \u00b7 Remediate an issue."],
    ["Always-on pulse", "Trust Index \u00b7 open issues \u00b7 monitored assets \u00b7 audit-ready % \u2014 live on the launcher."],
    ["One launcher", "State the intent in plain language; the right tool or the agent opens itself."],
  ];
  feats.forEach((f, i) => {
    const y = 3.35 + i * 1.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: rx, y, w: rw, h: 0.9, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: rx, y, w: 0.1, h: 0.9, fill: { color: [C.violet, C.sky, C.indigo][i] } });
    s.addText(f[0], { x: rx + 0.32, y: y + 0.13, w: rw - 0.5, h: 0.3, margin: 0, fontFace: BODY, fontSize: 14.5, bold: true, color: C.ink });
    s.addText(f[1], { x: rx + 0.32, y: y + 0.45, w: rw - 0.55, h: 0.4, margin: 0, fontFace: BODY, fontSize: 12, color: C.mutedDk, lineSpacingMultiple: 1.03 });
  });
}

/* ───────────────────────── Slide 5 — Business impact / close (dark) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.pass } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.warn } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.fail } });

  eyebrow(s, "Business impact", M, 0.55, C.indigo);
  s.addText("Quality that carries its own evidence", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 29, bold: true, color: C.paper,
  });

  const rows = [
    ["Defensible by construction", "Every verdict is a reproducible function + immutable trace \u2014 audit-ready, zero extra docs.", C.amber],
    ["No false failures", "Unmeasured dimensions read \u201cnot assessed,\u201d never a fabricated zero.", C.sky],
    ["Fit decided per use case", "A regulatory hard gate blocks UNFIT data before it enters a study.", C.violet],
    ["One quality surface", "Measure, assess fit, monitor, and remediate from a single agentic launcher.", C.indigo],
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

  const chy = 1.75 + 2 * (rowH + 0.3) + 0.05;
  s.addText("THE DIFFERENTIATOR", { x: M, y: chy, w: 12, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 2, color: C.muted });
  const chips = ["Two-tier ontology", "Verdict boundary = auditability", "Regulatory gate built in"];
  let cx = M;
  chips.forEach((ch) => {
    const cwid = 0.5 + ch.length * 0.092;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: chy + 0.34, w: cwid, h: 0.44, rectRadius: 0.06, fill: { color: "1A2249" }, line: { color: "27305A", width: 1 } });
    s.addText(ch, { x: cx, y: chy + 0.34, w: cwid, h: 0.44, margin: 0, align: "center", valign: "middle", fontFace: BODY, fontSize: 12.5, bold: true, color: C.paper });
    cx += cwid + 0.3;
  });

  s.addShape(pres.shapes.LINE, { x: M, y: 6.35, w: 12, h: 0, line: { color: "27305A", width: 1 } });
  s.addText([
    { text: "Stop reporting a number. ", options: { italic: true, color: C.paper } },
    { text: "Ship a verdict you can defend \u2014 sound data, fit for purpose, traceable to the function that decided it.", options: { italic: true, bold: true, color: C.indigo === "4F46E5" ? "A5B4FC" : C.indigo } },
  ], { x: M, y: 6.5, w: 12, h: 0.6, margin: 0, fontFace: HEAD, fontSize: 15.5, lineSpacingMultiple: 1.04 });
}

}

module.exports = { addQualityCenterSlides };

if (require.main === module) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.title = "Quality Center — Quality You Can Defend";
  addQualityCenterSlides(pres);
  pres.writeFile({ fileName: "docs/positioning/quality-center-overview-deck.pptx" }).then((f) => console.log("WROTE", f));
}
