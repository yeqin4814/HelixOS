/**
 * Helix OS client-exec deck converted to ZS standards.
 * Build:
 *   node docs/positioning/build-client-exec-deck.cjs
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

function addTrustCard(slide, x, title, body, color) {
  addCalloutBox(slide, title, body, {
    x,
    y: 2.05,
    w: 3.9,
    h: 2.0,
    fill: C.white,
    line: color,
    titleColor: color,
    titleFontSize: 17,
    bodyFontSize: 14,
    maxWords: 12,
  });
}

function addStepCard(slide, x, label, headline, detail, color) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x,
    y: 2.15,
    w: 3.85,
    h: 2.8,
    rectRadius: 0.06,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
    shadow: { type: "outer", color: "D9DCE2", blur: 2, angle: 45, distance: 1, opacity: 0.12 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y: 2.15,
    w: 3.85,
    h: 0.1,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(label, {
    x: x + 0.2,
    y: 2.35,
    w: 3.45,
    h: 0.25,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 11,
    bold: true,
    color: C.grey,
    align: "center",
  });
  slide.addText(headline, {
    x: x + 0.2,
    y: 2.68,
    w: 3.45,
    h: 0.7,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 16,
    bold: true,
    color: C.ink,
    align: "center",
  });
  slide.addText(detail, {
    x: x + 0.25,
    y: 3.45,
    w: 3.35,
    h: 1.3,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 13,
    color: C.grey,
    valign: "mid",
    align: "center",
  });
}

function addArrow(slide, x) {
  slide.addShape(SHAPES.CHEVRON, {
    x,
    y: 3.3,
    w: 0.35,
    h: 0.28,
    fill: { color: C.grey },
    line: { color: C.grey, width: 0 },
    adjustPoint: 0.6,
  });
}

function addBenefitRow(slide, y, title, left, right, color, tint = C.white) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x: M,
    y,
    w: 12.2,
    h: 1.02,
    rectRadius: 0.05,
    fill: { color: tint },
    line: { color: C.line, width: 1 },
    shadow: { type: "outer", color: "D9DCE2", blur: 2, angle: 45, distance: 1, opacity: 0.1 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x: M,
    y,
    w: 0.1,
    h: 1.02,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(title, {
    x: M + 0.2,
    y: y + 0.16,
    w: 2.7,
    h: 0.28,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 14,
    bold: true,
    color: C.ink,
  });
  slide.addText(left, {
    x: M + 3.05,
    y: y + 0.16,
    w: 4.3,
    h: 0.55,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 12,
    color: C.grey,
  });
  slide.addText(right, {
    x: M + 7.65,
    y: y + 0.16,
    w: 4.2,
    h: 0.55,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 12,
    color: C.ink,
  });
}

function addMetricChip(slide, x, y, label, value, color) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x,
    y,
    w: 2.9,
    h: 0.95,
    rectRadius: 0.06,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
    shadow: { type: "outer", color: "D9DCE2", blur: 1, angle: 45, distance: 1, opacity: 0.1 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y,
    w: 0.1,
    h: 0.95,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(value, {
    x: x + 0.2,
    y: y + 0.16,
    w: 2.5,
    h: 0.28,
    margin: 0,
    fontFace: TITLE_FONT,
    fontSize: 16,
    bold: true,
    color: C.ink,
    align: "center",
  });
  slide.addText(label, {
    x: x + 0.2,
    y: y + 0.5,
    w: 2.5,
    h: 0.2,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 11,
    color: C.grey,
    align: "center",
  });
}

function addPhaseRail(slide, x, y, label, detail, color) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x,
    y,
    w: 2.82,
    h: 2.1,
    rectRadius: 0.05,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
    shadow: { type: "outer", color: "D9DCE2", blur: 2, angle: 45, distance: 1, opacity: 0.1 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y,
    w: 2.82,
    h: 0.12,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(label, {
    x: x + 0.2,
    y: y + 0.35,
    w: 2.42,
    h: 0.26,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 11,
    bold: true,
    color: C.grey,
    align: "center",
  });
  slide.addText(detail, {
    x: x + 0.18,
    y: y + 0.72,
    w: 2.46,
    h: 1.12,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 13,
    color: C.ink,
    valign: "mid",
    align: "center",
  });
}

function addClientSlides(pres) {
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTitleLayoutArt(slide);
    ensureTitleLength("Helix OS helps pharma leaders trust AI decisions in regulated workflows");
    slide.addText("Client executive briefing", {
      x: M,
      y: 0.6,
      w: 1.65,
      h: 1.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 1,
      color: C.white,
    });
    slide.addText("Helix OS helps pharma leaders trust AI decisions in regulated workflows", {
      x: M,
      y: 2.34,
      w: 6.3,
      h: 1.82,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 35,
      bold: true,
      color: C.ink,
      lineSpacingMultiple: 1.0,
    });
    slide.addText("Prepared for client leadership team", {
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
    slide.addText("Discussion focus: decision speed, governance confidence, and evidence traceability.", {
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

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Model access is solved; trust in decisions is the new bottleneck", { fontSize: 31 });
    addContextLine(slide, "Leaders ask for defensible decisions, not stronger outputs.", { fontSize: 17 });
    addCalloutBox(slide, "Old buying question", "Can we secure a capable model?", {
      x: M,
      y: 2.0,
      w: 5.55,
      h: 1.45,
      line: C.grey,
      titleColor: C.grey,
      titleFontSize: 16,
      bodyFontSize: 14,
      maxWords: 6,
    });
    addCalloutBox(slide, "Current leadership question", "Can we trust each AI decision and defend it later?", {
      x: 6.65,
      y: 2.0,
      w: 5.55,
      h: 1.45,
      line: C.orange,
      titleColor: C.orange,
      titleFontSize: 16,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addCalloutBox(slide, "Implication", "Advantage shifts from model speed to operating discipline.", {
      x: M,
      y: 3.8,
      w: 12.2,
      h: 0.85,
      fill: C.paper,
      titleFontSize: 16,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addMetricChip(slide, M, 4.95, "Model parity", "High", C.grey);
    addMetricChip(slide, 3.95, 4.95, "Decision confidence", "Low", C.orange);
    addMetricChip(slide, 7.1, 4.95, "Governance traceability", "Uneven", C.teal);
    slide.addShape(SHAPES.LINE, {
      x: 3.58,
      y: 2.72,
      w: 2.7,
      h: 0,
      line: { color: C.line, width: 1 },
    });
    slide.addShape(SHAPES.CHEVRON, {
      x: 6.31,
      y: 2.61,
      w: 0.28,
      h: 0.22,
      fill: { color: C.line },
      line: { color: C.line, width: 0 },
      adjustPoint: 0.6,
    });
    addCalloutBox(slide, "Helix value", "Helix inserts decision controls beneath whichever model stack you choose.", {
      x: 10.05,
      y: 4.95,
      w: 2.15,
      h: 0.95,
      fill: C.paper,
      titleFontSize: 12,
      bodyFontSize: 11,
      maxWords: 10,
    });
    addSourceFootnote(slide, "Source: Helix executive positioning synthesis for regulated AI decision environments.");
    addContentFooter(slide, 2);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addSectionDivider(slide, 1, "Why decisions break", true);
    slide.addText("Without a trusted operating layer, model outputs become hard to operationalize.", {
      x: M,
      y: 3.55,
      w: 7.6,
      h: 0.24,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 18,
      color: C.paper,
    });
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Three recurring issues slow AI decisions in enterprise pharma", { fontSize: 31 });
    addContextLine(slide, "These failures appear before model performance becomes the blocker.", { fontSize: 18 });
    addTrustCard(slide, M, "Fragmented context", "Data and business meaning remain split across disconnected systems.", C.orange);
    addTrustCard(slide, 4.73, "Late governance", "Access and policy checks happen after teams have already invested effort.", C.teal);
    addTrustCard(slide, 8.86, "Weak memory", "Decision rationale is not captured for future review and reuse.", C.blue);
    addCalloutBox(slide, "Consequence", "Teams hesitate to act because recommendations are not fully defensible.", {
      x: M,
      y: 4.35,
      w: 12.2,
      h: 1.0,
      fill: C.paper,
      titleFontSize: 17,
      bodyFontSize: 15,
      maxWords: 10,
    });
    addSourceFootnote(slide, "Source: Helix workflow diagnostics from governance, quality, and data strategy functions.");
    addContentFooter(slide, 4);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Helix runs a governed decision loop, not a one-off AI response", { fontSize: 31 });
    addContextLine(slide, "Each cycle turns data into an auditable decision asset.", { fontSize: 17 });
    addStepCard(slide, M, "STEP 1", "Frame", "Declare decision intent, owner, and success criteria.", C.orange);
    addStepCard(slide, 4.73, "STEP 2", "Assemble", "Gather governed context, policy checks, and evidence.", C.teal);
    addStepCard(slide, 8.86, "STEP 3", "Decide + learn", "Issue verdict and store rationale for future reuse.", C.blue);
    addArrow(slide, 4.46);
    addArrow(slide, 8.59);
    addCalloutBox(slide, "Control boundary", "Models generate options; accountable humans own final decisions.", {
      x: M,
      y: 5.25,
      w: 12.2,
      h: 0.65,
      fill: C.paper,
      titleFontSize: 15,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addSourceFootnote(slide, "Source: Helix architecture and verdict-boundary control model.");
    addContentFooter(slide, 5);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Leadership impact appears in two horizons: immediate and compounding", { fontSize: 31 });
    addContextLine(slide, "Near-term gains, long-term advantage.", { fontSize: 17 });
    addBenefitRow(
      slide,
      2.0,
      "Immediate speed",
      "Decision prep compresses from days to hours.",
      "Leaders focus on tradeoffs, not reconciliation.",
      C.orange,
      C.white
    );
    addBenefitRow(
      slide,
      3.2,
      "Defensibility",
      "Each recommendation includes policy and evidence context.",
      "Audit dialogue shifts from debate to verification.",
      C.teal,
      C.paper
    );
    addBenefitRow(
      slide,
      4.4,
      "Compounding memory",
      "Past decisions become reusable institutional guidance.",
      "Future decisions start with stronger confidence baselines.",
      C.blue,
      C.white
    );
    addCalloutBox(slide, "Executive takeaway", "Gain faster execution and stronger decision economics over time.", {
      x: M,
      y: 5.7,
      w: 12.2,
      h: 0.65,
      fill: C.paper,
      titleFontSize: 15,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addSourceFootnote(slide, "Source: Helix model.");
    addContentFooter(slide, 6);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "A 90-day pilot proves value before broader rollout", { fontSize: 31 });
    addContextLine(slide, "Choose one urgent workflow, sponsored.", { fontSize: 17 });
    addCalloutBox(slide, "Weeks 1-2", "Define use case, owner, and measurable pilot outcomes.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 1.8,
      line: C.orange,
      titleColor: C.orange,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addCalloutBox(slide, "Weeks 3-8", "Run governed decision cycles and capture evidence quality.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 1.8,
      line: C.teal,
      titleColor: C.teal,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 9,
    });
    addCalloutBox(slide, "Weeks 9-12", "Review economics and authorize adjacent expansion.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 1.8,
      line: C.blue,
      titleColor: C.blue,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 8,
    });
    slide.addShape(SHAPES.LINE, {
      x: M + 0.15,
      y: 3.87,
      w: 11.6,
      h: 0,
      line: { color: C.line, width: 1 },
    });
    [M + 1.95, 5.68, 9.78].forEach((cx) => {
      slide.addShape(SHAPES.OVAL, {
        x: cx,
        y: 3.8,
        w: 0.14,
        h: 0.14,
        fill: { color: C.grey },
        line: { color: C.grey, width: 0 },
      });
    });
    addBulletList(slide, [
      "Start where urgency and data friction exist.",
      "Scale after confidence and economics are proven.",
    ], { x: M, y: 4.05, w: 7.2, maxWords: 16, fontSize: 16, step: 0.4 });
    addCalloutBox(slide, "Pilot rule", "Each phase should prove business impact and governance readiness.", {
      x: 7.6,
      y: 3.95,
      w: 4.6,
      h: 1.45,
      fill: C.paper,
      titleFontSize: 16,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addSourceFootnote(slide, "Source: Helix.");
    addContentFooter(slide, 7);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Roadmap to value follows four phases with explicit gates", { fontSize: 31 });
    addContextLine(slide, "Each phase closes with a gate before scaling.", { fontSize: 17 });
    addPhaseRail(slide, M, 2.15, "PHASE 1: ALIGN", "Confirm intent contract and ownership model.", C.orange);
    addPhaseRail(slide, 4.07, 2.15, "PHASE 2: OPERATE", "Run live workflow with governed evidence loops.", C.teal);
    addPhaseRail(slide, 7.14, 2.15, "PHASE 3: VERIFY", "Measure economics, trust, and adoption outcomes.", C.blue);
    addPhaseRail(slide, 10.21, 2.15, "PHASE 4: SCALE", "Extend to adjacent workflows with shared controls.", C.orange);
    [3.72, 6.79, 9.86].forEach((x) => {
      slide.addShape(SHAPES.CHEVRON, {
        x,
        y: 3.08,
        w: 0.24,
        h: 0.2,
        fill: { color: C.line },
        line: { color: C.line, width: 0 },
        adjustPoint: 0.6,
      });
    });
    addCalloutBox(slide, "Timing guide", "Initial value signal typically appears in the first 60 to 90 days.", {
      x: M,
      y: 5.25,
      w: 12.2,
      h: 0.65,
      fill: C.paper,
      titleFontSize: 15,
      bodyFontSize: 14,
      maxWords: 13,
    });
    addSourceFootnote(slide, "Source: Helix implementation sequencing and milestone assumptions.");
    addContentFooter(slide, 8);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Next step: align on one live decision workflow and launch a pilot", { fontSize: 30 });
    addContextLine(slide, "A focused working session confirms fit, scope, ownership, and success metrics.", { fontSize: 17 });
    addBulletList(slide, [
      "Bring one high-urgency decision currently constrained by data friction.",
      "Define required context, policy checks, and expected evidence outputs.",
      "Agree pilot owner, timeline, and success thresholds.",
    ], { x: M, y: 2.0, w: 6.9, maxWords: 28, fontSize: 16, step: 0.42 });
    addCalloutBox(slide, "Decision ask", "Confirm your pilot workflow and executive sponsor to proceed.", {
      x: 7.45,
      y: 2.0,
      w: 4.75,
      h: 2.3,
      fill: C.paper,
      titleFontSize: 18,
      bodyFontSize: 16,
      maxWords: 9,
    });
    addMetricChip(slide, 7.45, 4.7, "Session length", "90 minutes", C.orange);
    addMetricChip(slide, 10.6, 4.7, "Output", "Pilot charter", C.teal);
    addSourceFootnote(slide, "Source: Helix client engagement framework for pilot initiation and scale planning.");
    addContentFooter(slide, 9);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTitleLayoutArt(slide);
    slide.addText("Thank you!", {
      x: M,
      y: 2.6,
      w: 6.2,
      h: 0.9,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 36,
      bold: true,
      color: C.ink,
    });
    slide.addText("Helix OS executive briefing", {
      x: M,
      y: 4.45,
      w: 6.2,
      h: 0.35,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 18,
      color: C.grey,
    });
  }
}

if (require.main === module) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.title = "Helix OS client executive deck";
  addClientSlides(pres);
  const out = require("path").join(__dirname, "client-exec-deck.pptx");
  pres.writeFile({ fileName: out }).then(() => console.log("WROTE " + out));
}

module.exports = { addClientSlides };
