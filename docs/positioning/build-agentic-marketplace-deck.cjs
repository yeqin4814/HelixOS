/**
 * Agentic Marketplace — 5-slide GTM overview deck.
 * Source: workspace research — app/agentic-marketplace/*, lib/services/marketplace/*,
 *   components/features/marketplace/synthetic-twin-playground.tsx, docs/SOLUTION_BRIEF.md, docs/PRD.md
 * Build:  node docs/positioning/build-agentic-marketplace-deck.cjs
 */
const pptxgen = require("pptxgenjs");

function addAgenticMarketplaceSlides(pres) {

const W = 13.33;
const H = 7.5;
const M = 0.7;

// Palette — "Teal Trust" marketplace theme + per-agent accents
const C = {
  bg: "07201F",        // near-black teal (dark slides)
  bgCard: "0E2E2C",    // dark card
  light: "F6FBFA",     // light slide bg
  card: "FFFFFF",
  ink: "0B1F1E",       // near-black ink (on light)
  paper: "ECFDF8",     // light text (on dark)
  muted: "8FB3AD",     // muted teal-grey
  mutedDk: "5B7A75",
  teal: "0D9488",      // primary / marketplace
  tealDk: "0F766E",
  cyan: "06B6D4",      // Concierge / Shopper
  cyanDk: "0E7490",
  violet: "7C3AED",    // Access / Broker
  violetDk: "6D28D9",
  amber: "D97706",     // Analyst / value
  amberDk: "B45309",
  emerald: "059669",   // Guardian / synthetic twin / privacy
  emeraldDk: "047857",
  rose: "E11D48",      // pain
  line: "DCEDEA",
};

const HEAD = "Georgia";
const BODY = "Calibri";

const shadow = () => ({ type: "outer", color: "0B1F1E", blur: 9, offset: 3, angle: 135, opacity: 0.16 });

function eyebrow(slide, text, x, y, color) {
  slide.addText(text.toUpperCase(), {
    x, y, w: 9, h: 0.3, margin: 0,
    fontFace: BODY, fontSize: 12, bold: true, color, charSpacing: 3, align: "left",
  });
}

function agentPill(slide, x, y, color, label, sub) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: 0.26, h: 0.26, fill: { color } });
  slide.addText(label, { x: x + 0.36, y: y - 0.12, w: 2.9, h: 0.3, margin: 0, fontFace: BODY, fontSize: 14, bold: true, color: C.paper });
  slide.addText(sub, { x: x + 0.36, y: y + 0.17, w: 2.9, h: 0.26, margin: 0, fontFace: BODY, fontSize: 10.5, color: C.muted });
}

/* ───────────────────────── Slide 1 — Title (dark) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  // left accent ribbon — 4 stacked agent bars
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 4, fill: { color: C.cyan } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 4, w: 0.22, h: H / 4, fill: { color: C.violet } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 2, w: 0.22, h: H / 4, fill: { color: C.amber } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (3 * H) / 4, w: 0.22, h: H / 4, fill: { color: C.emerald } });

  eyebrow(s, "Helix OS  ·  Agentic Marketplace", M, 1.0, C.muted);

  s.addText("From stated intent to\nprovisioned access — in minutes", {
    x: M, y: 1.5, w: 11.2, h: 2.0, margin: 0,
    fontFace: HEAD, fontSize: 38, bold: true, color: C.paper, lineSpacingMultiple: 1.02,
  });

  s.addText(
    "A multi-agent data marketplace where a plain-language request is matched, negotiated, privacy-shielded, and fulfilled by a team of specialized agents — not a quarter-long procurement ticket.",
    { x: M, y: 3.7, w: 9.2, h: 1.0, margin: 0, fontFace: BODY, fontSize: 16, color: C.muted, lineSpacingMultiple: 1.12 }
  );

  // four-agent motif row
  agentPill(s, M, 5.25, C.cyan, "Data Concierge", "Personal Shopper — intent → match");
  agentPill(s, M + 3.15, 5.25, C.violet, "Access Broker", "Negotiates policy → provisions");
  agentPill(s, M + 6.3, 5.25, C.amber, "In-Situ Analyst", "Try-before-you-buy validation");
  agentPill(s, M + 9.45, 5.25, C.emerald, "Privacy Guardian", "Synthetic twin + masking");

  s.addShape(pres.shapes.LINE, { x: M, y: 6.25, w: 12.0, h: 0, line: { color: "1C3B38", width: 1 } });
  s.addText([
    { text: "Discovery to autonomous fulfillment — ", options: { italic: true, color: C.paper } },
    { text: "minutes, not weeks.", options: { italic: true, bold: true, color: C.cyan } },
  ], { x: M, y: 6.45, w: 12, h: 0.5, margin: 0, fontFace: HEAD, fontSize: 18 });
}

/* ───────────────────────── Slide 2 — The problem (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "The problem", M, 0.55, C.rose);
  s.addText("Data is abundant. Getting the right data, cleared to use, is not.", {
    x: M, y: 0.85, w: 12, h: 0.9, margin: 0, fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
  });

  // big stat callout (left)
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 2.0, w: 3.5, h: 4.7, rectRadius: 0.08, fill: { color: C.ink }, shadow: shadow() });
  s.addText("Weeks", { x: M + 0.05, y: 2.5, w: 3.4, h: 1.0, margin: 0, align: "center", fontFace: HEAD, fontSize: 44, bold: true, color: C.paper });
  s.addText("from \u201cI need data for X\u201d to\na cleared, queryable dataset \u2014\nacross catalogs, legal, and IT", {
    x: M + 0.25, y: 3.55, w: 3.0, h: 1.3, margin: 0, align: "center", fontFace: BODY, fontSize: 13, color: C.muted, lineSpacingMultiple: 1.1,
  });
  s.addShape(pres.shapes.LINE, { x: M + 0.6, y: 5.0, w: 2.3, h: 0, line: { color: "2C3F3D", width: 1 } });
  s.addText("Discovery, DUA review, and\nprovisioning are three\ndisconnected manual queues.", {
    x: M + 0.25, y: 5.2, w: 3.0, h: 1.2, margin: 0, align: "center", fontFace: BODY, fontSize: 13, italic: true, color: C.paper, lineSpacingMultiple: 1.1,
  });

  // three pain cards (right)
  const pains = [
    ["Keyword search misses intent", "Catalogs match strings, not the business question — the fit-for-purpose dataset stays buried."],
    ["Approval gates stall analysis", "Legal DUA review and access provisioning run as separate tickets; insight waits on the slowest queue."],
    ["No safe way to look first", "You can't evaluate sensitive data before approval, so teams buy non-fit assets or stall entirely."],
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
    { text: "The cost isn't just time.  ", options: { bold: true, color: "92400E" } },
    { text: "Every stalled request pushes teams toward buying data they can't fully evaluate \u2014 paying for non-fit assets and re-licensing what the org already owns.", options: { color: "92400E" } },
  ], { x: px + 0.35, y: by + 0.16, w: pw - 0.7, h: 0.75, margin: 0, fontFace: BODY, fontSize: 13.5, lineSpacingMultiple: 1.08, valign: "middle" });
}

/* ───────────────────────── Slide 3 — The agent ecosystem flow (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "How it works", M, 0.55, C.tealDk);
  s.addText("One intent, handed across a team of specialized agents", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
  });

  // intent entry chip
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.85, w: 12.13 - 0.16, h: 0.62, rectRadius: 0.06, fill: { color: C.ink } });
  s.addText([
    { text: "STATED INTENT   ", options: { bold: true, color: C.cyan, charSpacing: 1 } },
    { text: "\u201cFind patient cohorts with screen failures in cardiology\u201d  \u2192  routed to the agent team", options: { color: C.paper } },
  ], { x: M + 0.35, y: 1.85, w: 11.4, h: 0.62, margin: 0, fontFace: BODY, fontSize: 14, valign: "middle" });

  // four agent stages
  const stages = [
    { n: "1", name: "Data Concierge", role: "Personal Shopper", color: C.cyan, dk: C.cyanDk,
      desc: "Maps the business question to fit-for-purpose assets \u2014 intent, not keywords.", out: "Ranked matches + trust scores" },
    { n: "2", name: "Access Broker", role: "Autonomous Negotiation", color: C.violet, dk: C.violetDk,
      desc: "Clears policy, drafts the DUA, and provisions \u2014 or grants 48h temp access.", out: "Machine-readable DUA + grant" },
    { n: "3", name: "In-Situ Analyst", role: "Try-Before-You-Buy", color: C.amber, dk: C.amberDk,
      desc: "Validates quality and answers questions in a sandbox before you commit.", out: "Fitness verdict + viz" },
    { n: "4", name: "Privacy Guardian", role: "Safe-by-Default", color: C.emerald, dk: C.emeraldDk,
      desc: "Shields every session \u2014 masking, differential privacy, synthetic twin preview.", out: "k-anonymity \u2265 5, zero re-ID" },
  ];
  const cw = 2.9, gap = 0.21, cy = 2.75, ch = 3.35;
  stages.forEach((st, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: cy, w: cw, h: ch, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: cy, w: cw, h: 0.13, fill: { color: st.color } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: cy + 0.38, w: 0.46, h: 0.46, fill: { color: st.color } });
    s.addText(st.n, { x: x + 0.3, y: cy + 0.38, w: 0.46, h: 0.46, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 19, bold: true, color: "FFFFFF" });
    s.addText(st.name, { x: x + 0.88, y: cy + 0.4, w: cw - 1.0, h: 0.32, margin: 0, fontFace: BODY, fontSize: 14.5, bold: true, color: C.ink });
    s.addText(st.role, { x: x + 0.88, y: cy + 0.72, w: cw - 1.0, h: 0.26, margin: 0, fontFace: BODY, fontSize: 10.5, italic: true, color: st.dk });
    s.addText(st.desc, { x: x + 0.3, y: cy + 1.15, w: cw - 0.55, h: 1.0, margin: 0, fontFace: BODY, fontSize: 12.5, color: C.mutedDk, lineSpacingMultiple: 1.06 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: cy + 2.55, w: cw - 0.6, h: 0.62, rectRadius: 0.05, fill: { color: "F1F5F4" } });
    s.addText("OUTPUT", { x: x + 0.42, y: cy + 2.61, w: cw - 0.8, h: 0.2, margin: 0, fontFace: BODY, fontSize: 8.5, bold: true, charSpacing: 1.5, color: C.mutedDk });
    s.addText(st.out, { x: x + 0.42, y: cy + 2.8, w: cw - 0.84, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, color: st.dk });
  });

  // governance footer band
  const fy = cy + ch + 0.28;
  s.addText([
    { text: "Governed throughout:  ", options: { bold: true, color: C.tealDk } },
    { text: "the Guardian agent enforces policy on every hand-off \u2014 dynamic PII/PHI masking, differential privacy, and an immutable audit trail behind each grant.", options: { color: C.mutedDk } },
  ], { x: M, y: fy, w: 12.13, h: 0.5, margin: 0, fontFace: BODY, fontSize: 13, lineSpacingMultiple: 1.05, valign: "middle" });
}

/* ───────────────────────── Slide 4 — Three headline capabilities (light) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "What you get", M, 0.55, C.violetDk);
  s.addText("Three capabilities that collapse the intent-to-access gap", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 26, bold: true, color: C.ink,
  });

  const caps = [
    { tag: "DATA CONCIERGE", name: "Intent-first discovery", color: C.cyan, dk: C.cyanDk,
      lead: "Describe the business question in plain language; the Shopper agent returns fit-for-purpose assets, not keyword hits.",
      points: ["Natural-language intent \u2192 ranked matches", "Trust + quality score per asset", "Hand-off straight into the Analyst sandbox"] },
    { tag: "ACCESS BROKER", name: "Autonomous provisioning", color: C.violet, dk: C.violetDk,
      lead: "The Broker agent clears policy, drafts a machine-readable DUA, and provisions access \u2014 or grants a time-boxed preview.",
      points: ["Policy \u2192 terms \u2192 grant, cleared in-line", "48h temp access while DUA finalizes", "Every grant logged to an audit ledger"] },
    { tag: "SYNTHETIC TWIN", name: "Look before you're cleared", color: C.emerald, dk: C.emeraldDk,
      lead: "Blocked on approval? The Guardian agent generates a privacy-safe synthetic twin so analysis starts now, not after legal.",
      points: ["Statistical fidelity to the source schema", "Differential privacy \u00b7 k-anonymity \u2265 5", "Query in seconds \u2014 zero re-identification"] },
  ];
  const cw = 3.71, gap = 0.4, cy = 1.9, ch = 4.05;
  caps.forEach((c, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: cy, w: cw, h: ch, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: cy, w: cw, h: 0.16, fill: { color: c.color } });
    s.addText(c.tag, { x: x + 0.34, y: cy + 0.36, w: cw - 0.6, h: 0.26, margin: 0, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 2, color: c.dk });
    s.addText(c.name, { x: x + 0.34, y: cy + 0.64, w: cw - 0.6, h: 0.6, margin: 0, fontFace: HEAD, fontSize: 19, bold: true, color: C.ink, lineSpacingMultiple: 0.98 });
    s.addText(c.lead, { x: x + 0.34, y: cy + 1.38, w: cw - 0.64, h: 1.1, margin: 0, fontFace: BODY, fontSize: 12.5, color: C.mutedDk, lineSpacingMultiple: 1.08 });
    const pts = c.points.map((p, j) => ({
      text: p,
      options: { bullet: { code: "2022" }, color: C.ink, fontSize: 12, breakLine: j < c.points.length - 1, paraSpaceAfter: 6 },
    }));
    s.addText(pts, { x: x + 0.34, y: cy + 2.6, w: cw - 0.64, h: 1.3, margin: 0, fontFace: BODY, valign: "top" });
  });
}

/* ───────────────────────── Slide 5 — Business impact / close (dark) ───────────────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 4, fill: { color: C.cyan } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 4, w: 0.22, h: H / 4, fill: { color: C.violet } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 2, w: 0.22, h: H / 4, fill: { color: C.amber } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (3 * H) / 4, w: 0.22, h: H / 4, fill: { color: C.emerald } });

  eyebrow(s, "Business impact", M, 0.55, C.cyan);
  s.addText("A marketplace that fulfills, not just lists", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 29, bold: true, color: C.paper,
  });

  const rows = [
    ["Minutes, not weeks", "Discovery, DUA, and provisioning collapse into one agent-driven flow.", C.cyan],
    ["Analyze while you wait", "Synthetic twin + sandbox unblock analysis before approval clears.", C.emerald],
    ["Buy only what fits", "Try-before-you-buy validation kills non-fit purchases and re-licensing.", C.amber],
    ["Governed by construction", "Masking, differential privacy, and an audit ledger on every grant.", C.violet],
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
  const chips = ["Intent-first, not keyword", "Safe-by-default preview", "Agentic fulfillment"];
  let cx = M;
  chips.forEach((ch) => {
    const cwid = 0.5 + ch.length * 0.092;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: chy + 0.34, w: cwid, h: 0.44, rectRadius: 0.06, fill: { color: "0E2E2C" }, line: { color: "1C3B38", width: 1 } });
    s.addText(ch, { x: cx, y: chy + 0.34, w: cwid, h: 0.44, margin: 0, align: "center", valign: "middle", fontFace: BODY, fontSize: 12.5, bold: true, color: C.paper });
    cx += cwid + 0.3;
  });

  s.addShape(pres.shapes.LINE, { x: M, y: 6.45, w: 12, h: 0, line: { color: "1C3B38", width: 1 } });
  s.addText([
    { text: "Stop shopping a catalog. ", options: { italic: true, color: C.paper } },
    { text: "State the intent \u2014 the agents discover, negotiate, shield, and fulfill.", options: { italic: true, bold: true, color: C.cyan } },
  ], { x: M, y: 6.6, w: 12, h: 0.55, margin: 0, fontFace: HEAD, fontSize: 16, lineSpacingMultiple: 1.05 });
}

}

module.exports = { addAgenticMarketplaceSlides };

if (require.main === module) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.title = "Agentic Marketplace — Intent to Access in Minutes";
  addAgenticMarketplaceSlides(pres);
  pres.writeFile({ fileName: "docs/positioning/agentic-marketplace-overview-deck.pptx" }).then((f) => console.log("WROTE", f));
}
