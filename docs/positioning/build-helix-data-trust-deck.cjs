/**
 * Helix OS — Data Trust Platform: combined holistic deck.
 * 3-slide capstone (FAIR & trusted data for AI) + the three capability sections.
 * Source: docs/positioning/fair-trusted-data-for-ai.md + the three section build scripts.
 * Build:  node docs/positioning/build-helix-data-trust-deck.cjs
 */
const pptxgen = require("pptxgenjs");
const { addDataCouncilSlides } = require("./build-data-council-deck.cjs");
const { addAgenticMarketplaceSlides } = require("./build-agentic-marketplace-deck.cjs");
const { addQualityCenterSlides } = require("./build-quality-center-deck.cjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.author = "Helix OS";
pres.title = "Helix OS — FAIR & Trusted Data for AI";

const W = 13.33;
const H = 7.5;
const M = 0.7;

// Capstone palette — neutral indigo/slate base previewing the three section accents
const C = {
  bg: "0B1020",        // deep slate-indigo (dark slides)
  bgCard: "161E38",    // dark card
  light: "F7F8FC",     // light slide bg
  card: "FFFFFF",
  ink: "0F1430",       // near-black ink (on light)
  paper: "EEF1FB",     // light text (on dark)
  muted: "94A0C4",     // muted slate
  mutedDk: "5A6390",
  council: "0EA5E9",   // Data Council — sky
  councilDk: "0369A1",
  market: "10B981",    // Agentic Marketplace — emerald
  marketDk: "047857",
  quality: "8B5CF6",   // Quality Center — violet
  qualityDk: "6D28D9",
  ai: "A855F7",        // trusted data for AI — purple
  amber: "F59E0B",     // verdict boundary
  amberDk: "B45309",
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

function capPill(slide, x, y, color, label, sub) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: 0.26, h: 0.26, fill: { color } });
  slide.addText(label, { x: x + 0.36, y: y - 0.12, w: 3.6, h: 0.3, margin: 0, fontFace: BODY, fontSize: 15, bold: true, color: C.paper });
  slide.addText(sub, { x: x + 0.36, y: y + 0.18, w: 3.6, h: 0.26, margin: 0, fontFace: BODY, fontSize: 11, color: C.muted });
}

/* ───────────────── Capstone 1 — Title (dark) ───────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.bg };

  // left accent ribbon — 3 capability bars
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.council } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.market } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.quality } });

  eyebrow(s, "Helix OS  ·  Data Trust Platform", M, 1.0, C.muted);

  s.addText("FAIR & trusted data for AI", {
    x: M, y: 1.5, w: 11.5, h: 1.1, margin: 0,
    fontFace: HEAD, fontSize: 44, bold: true, color: C.paper,
  });

  s.addText(
    "Enterprise AI is bottlenecked not on models but on data the organization can trust and defend. Three Helix OS capabilities compose into one operating system that makes pharma data FAIR — and auditable — by construction.",
    { x: M, y: 2.75, w: 9.4, h: 1.1, margin: 0, fontFace: BODY, fontSize: 16, color: C.muted, lineSpacingMultiple: 1.12 }
  );

  // three-capability motif row
  capPill(s, M, 4.35, C.council, "Data Council", "Decide what data is worth trusting");
  capPill(s, M + 4.2, 4.35, C.market, "Agentic Marketplace", "Make it accessible, in control");
  capPill(s, M + 8.4, 4.35, C.quality, "Quality Center", "Certify it sound & fit for purpose");

  // arrow to AI
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.15, w: 12.0, h: 0.9, rectRadius: 0.06, fill: { color: C.bgCard } });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: 5.15, w: 0.1, h: 0.9, fill: { color: C.ai } });
  s.addText([
    { text: "→  Trusted data for AI   ", options: { bold: true, color: C.ai === "A855F7" ? "C4B5FD" : C.ai } },
    { text: "RWE · models · agents · regulatory submissions — fed only data that carries its own evidence.", options: { color: C.paper } },
  ], { x: M + 0.4, y: 5.15, w: 11.4, h: 0.9, margin: 0, valign: "middle", fontFace: BODY, fontSize: 15 });

  s.addShape(pres.shapes.LINE, { x: M, y: 6.45, w: 12.0, h: 0, line: { color: "242C4A", width: 1 } });
  s.addText([
    { text: "The model proposes. ", options: { italic: true, color: C.paper } },
    { text: "Deterministic domain code decides.", options: { italic: true, bold: true, color: C.amber } },
  ], { x: M, y: 6.6, w: 12, h: 0.5, margin: 0, fontFace: HEAD, fontSize: 17 });
}

/* ───────────────── Capstone 2 — The lifecycle story flow (light) ───────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "The story", M, 0.55, C.councilDk);
  s.addText("Three capabilities, one data-trust lifecycle", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
  });

  // four stages in a row
  const stages = [
    { n: "①", tag: "DATA COUNCIL", name: "Decide", color: C.council, dk: C.councilDk,
      desc: "Fuse demand × fitness × reuse × ROI. Reuse what we hold, or acquire what we don't." },
    { n: "②", tag: "AGENTIC MARKETPLACE", name: "Access", color: C.market, dk: C.marketDk,
      desc: "Match intent to assets, negotiate & provision, preview safely via a synthetic twin." },
    { n: "③", tag: "QUALITY CENTER", name: "Certify", color: C.quality, dk: C.qualityDk,
      desc: "Intrinsically sound? Fit for THIS use case? A deterministic pass/warn/fail behind a regulatory gate." },
    { n: "④", tag: "TRUSTED DATA", name: "For AI", color: C.ai, dk: "7E22CE",
      desc: "Only data that is fit, sound, and defensible reaches RWE, models, agents, and submissions." },
  ];
  const cw = 2.84, gap = 0.23, cy = 1.95, ch = 3.0;
  stages.forEach((st, i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: cy, w: cw, h: ch, rectRadius: 0.07, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: cy, w: cw, h: 0.14, fill: { color: st.color } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: cy + 0.38, w: 0.5, h: 0.5, fill: { color: st.color } });
    s.addText(st.n, { x: x + 0.3, y: cy + 0.36, w: 0.5, h: 0.5, margin: 0, align: "center", valign: "middle", fontFace: HEAD, fontSize: 18, bold: true, color: "FFFFFF" });
    s.addText(st.name, { x: x + 0.9, y: cy + 0.42, w: cw - 1.1, h: 0.34, margin: 0, fontFace: HEAD, fontSize: 18, bold: true, color: C.ink });
    s.addText(st.tag, { x: x + 0.3, y: cy + 1.0, w: cw - 0.55, h: 0.24, margin: 0, fontFace: BODY, fontSize: 9, bold: true, charSpacing: 1.5, color: st.dk });
    s.addText(st.desc, { x: x + 0.3, y: cy + 1.28, w: cw - 0.55, h: 1.6, margin: 0, fontFace: BODY, fontSize: 12, color: C.mutedDk, lineSpacingMultiple: 1.08 });
    // connector arrow
    if (i < stages.length - 1) {
      s.addText("→", { x: x + cw - 0.04, y: cy + 1.1, w: 0.3, h: 0.4, margin: 0, align: "center", valign: "middle", fontFace: BODY, fontSize: 18, bold: true, color: C.mutedDk });
    }
  });

  // loop-back band
  const fy = cy + ch + 0.3;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: fy, w: 11.93, h: 1.0, rectRadius: 0.06, fill: { color: "FEF3C7" }, line: { color: C.amber, width: 1 } });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: fy, w: 0.1, h: 1.0, fill: { color: C.amber } });
  s.addText([
    { text: "The lifecycle is closed.  ", options: { bold: true, color: "92400E" } },
    { text: "Data the Quality Center finds ", options: { color: "92400E" } },
    { text: "unfit", options: { bold: true, italic: true, color: "92400E" } },
    { text: " loops straight back to the Data Council as a fresh sourcing signal — the org never re-buys a known-bad asset, and never trusts data it can't defend.", options: { color: "92400E" } },
  ], { x: M + 0.4, y: fy + 0.16, w: 11.2, h: 0.7, margin: 0, valign: "middle", fontFace: BODY, fontSize: 13.5, lineSpacingMultiple: 1.06 });
}

/* ───────────────── Capstone 3 — FAIR by construction + verdict boundary (light) ───────────────── */
{
  const s = pres.addSlide();
  s.background = { color: C.light };

  eyebrow(s, "Why it matters", M, 0.55, C.qualityDk);
  s.addText("FAIR by construction, trusted by the verdict boundary", {
    x: M, y: 0.85, w: 12, h: 0.7, margin: 0, fontFace: HEAD, fontSize: 26, bold: true, color: C.ink,
  });

  // left: FAIR rows
  const lx = M, lw = 6.7;
  s.addText("FAIR — OPERATIONALIZED, NOT JUST CATALOGUED", { x: lx, y: 1.85, w: lw, h: 0.3, margin: 0, fontFace: BODY, fontSize: 11, bold: true, charSpacing: 1.5, color: C.mutedDk });
  const fair = [
    ["Findable", "Portfolio + unmet-need ranking → intent-first discovery", C.council],
    ["Accessible", "Autonomous DUA + provisioning; synthetic-twin preview", C.market],
    ["Interoperable", "Intrinsic dimensions on OMOP / CDISC / SNOMED", C.quality],
    ["Reusable", "Reuse interception + fit-for-purpose, per use case", C.council],
  ];
  fair.forEach((f, i) => {
    const y = 2.2 + i * 1.02;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx, y, w: lw, h: 0.88, rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: lx, y, w: 0.1, h: 0.88, fill: { color: f[2] } });
    s.addText(f[0], { x: lx + 0.32, y: y + 0.13, w: lw - 0.5, h: 0.3, margin: 0, fontFace: BODY, fontSize: 15, bold: true, color: C.ink });
    s.addText(f[1], { x: lx + 0.32, y: y + 0.44, w: lw - 0.55, h: 0.4, margin: 0, fontFace: BODY, fontSize: 12, color: C.mutedDk, lineSpacingMultiple: 1.03 });
  });

  // right: verdict boundary thread
  const rx = lx + lw + 0.45, rw = 11.93 - lw - 0.45;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: rx, y: 1.85, w: rw, h: 4.37, rectRadius: 0.07, fill: { color: C.ink }, shadow: shadow() });
  s.addShape(pres.shapes.RECTANGLE, { x: rx, y: 1.85, w: 0.12, h: 4.37, fill: { color: C.amber } });
  s.addText("THE VERDICT BOUNDARY", { x: rx + 0.4, y: 2.1, w: rw - 0.6, h: 0.3, margin: 0, fontFace: BODY, fontSize: 12, bold: true, charSpacing: 1.5, color: C.amber });
  s.addText("Every link is decided by deterministic domain code — never model prose — so the data feeding AI is trusted by construction, not by assertion.", {
    x: rx + 0.4, y: 2.42, w: rw - 0.7, h: 0.8, margin: 0, fontFace: BODY, fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.08,
  });
  const deciders = [
    ["Data Council", "auditDataRequest · UNI · strategy board", C.council],
    ["Agentic Marketplace", "schema overlap · DUA clearing · k-anon ≥ 5", C.market],
    ["Quality Center", "intrinsic index · fit score + gate · band", C.quality],
  ];
  deciders.forEach((d, i) => {
    const y = 3.4 + i * 0.92;
    s.addShape(pres.shapes.OVAL, { x: rx + 0.4, y: y + 0.04, w: 0.18, h: 0.18, fill: { color: d[2] } });
    s.addText(d[0], { x: rx + 0.68, y: y - 0.04, w: rw - 1.0, h: 0.3, margin: 0, fontFace: BODY, fontSize: 14, bold: true, color: C.paper });
    s.addText(d[1], { x: rx + 0.68, y: y + 0.28, w: rw - 1.0, h: 0.3, margin: 0, fontFace: "Consolas", fontSize: 10.5, color: C.muted });
  });

  // capstone one-liner
  s.addShape(pres.shapes.LINE, { x: M, y: 6.35, w: 11.93, h: 0, line: { color: C.line, width: 1 } });
  s.addText([
    { text: "Data Council decides what's worth trusting, the Marketplace makes it accessible without losing control, the Quality Center certifies it's sound and fit — ", options: { italic: true, color: C.mutedDk } },
    { text: "turning siloed data into FAIR, auditable, AI-ready evidence.", options: { italic: true, bold: true, color: C.ink } },
  ], { x: M, y: 6.47, w: 11.93, h: 0.6, margin: 0, fontFace: HEAD, fontSize: 13.5, lineSpacingMultiple: 1.03 });
}

/* ───────────────── Sections — the three capability decks ───────────────── */
addDataCouncilSlides(pres);
addAgenticMarketplaceSlides(pres);
addQualityCenterSlides(pres);

pres.writeFile({ fileName: "docs/positioning/helix-data-trust-deck.pptx" }).then((f) => console.log("WROTE", f));
