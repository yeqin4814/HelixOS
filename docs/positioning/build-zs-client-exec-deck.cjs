/**
 * ZS client-executive scaffold.
 * Reference template: docs/positioning/Sample Slides.pptx
 * Shared tokens/helpers: docs/positioning/build-zs-template-deck.cjs
 *
 * Build:
 *   node docs/positioning/build-zs-client-exec-deck.cjs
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

const { W, H, M, C, TITLE_FONT, BODY_FONT } = TOKENS;
const SHAPES = new pptxgen().shapes;

function addHeadlineMetric(slide, metric, label, implication) {
  slide.addText(metric, {
    x: M,
    y: 2.0,
    w: 4.6,
    h: 1.0,
    margin: 0,
    fontFace: TITLE_FONT,
    fontSize: 36,
    bold: true,
    color: C.orange,
  });
  slide.addText(label, {
    x: M,
    y: 2.95,
    w: 5.0,
    h: 0.35,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 18,
    bold: true,
    color: C.ink,
  });
  slide.addText(implication, {
    x: M,
    y: 3.4,
    w: 5.2,
    h: 0.75,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 16,
    color: C.grey,
  });
}

function addPill(slide, text, opts = {}) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x: opts.x,
    y: opts.y,
    w: opts.w,
    h: opts.h,
    rectRadius: 0.05,
    fill: { color: opts.fill ?? C.paper },
    line: { color: opts.line ?? C.line, width: 1 },
  });
  slide.addText(text, {
    x: opts.x + 0.15,
    y: opts.y + 0.1,
    w: opts.w - 0.3,
    h: opts.h - 0.2,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: opts.fontSize ?? 12,
    bold: !!opts.bold,
    color: opts.color ?? C.ink,
    align: "center",
    valign: "mid",
  });
}

function buildDeck() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.company = "Helix OS";
  pres.subject = "ZS client executive scaffold";
  pres.title = "ZS client executive scaffold";
  pres.lang = "en-US";

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTitleLayoutArt(slide);
    ensureTitleLength("Trusted AI decisions move faster when evidence is visible on one page");
    slide.addText("Client name", {
      x: M,
      y: 0.6,
      w: 1.65,
      h: 1.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 1,
      color: C.white,
    });
    slide.addText("Trusted AI decisions move faster when evidence is visible on one page", {
      x: M,
      y: 2.34,
      w: 6.3,
      h: 1.82,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 36,
      bold: true,
      color: C.ink,
      lineSpacingMultiple: 1.0,
    });
    slide.addText("Prepared for client name", {
      x: M,
      y: 4.58,
      w: 6.3,
      h: 0.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 18,
      color: C.ink,
    });
    slide.addText("Month YYYY", {
      x: M,
      y: 4.92,
      w: 6.3,
      h: 0.2,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 11,
      color: C.grey,
    });
    slide.addText("Replace with the client-approved confidentiality statement before distribution.", {
      x: M,
      y: 5.59,
      w: 6.3,
      h: 0.34,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 10,
      color: C.grey,
    });
    slide.addText("Office and contact number", {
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
    addInsightTitle(slide, "Leadership can act faster when the recommendation, risk, and proof stay in one frame", { fontSize: 32 });
    addContextLine(slide, "Use this for the opening readout, not backup detail.", { fontSize: 18 });
    addCalloutBox(slide, "Recommendation", "State the action in plain language.", {
      x: M,
      y: 1.95,
      w: 3.9,
      h: 1.55,
      fill: C.white,
      line: C.orange,
      titleColor: C.orange,
      bodyColor: C.grey,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addCalloutBox(slide, "Risk if delayed", "Show one cost of waiting.", {
      x: 4.72,
      y: 1.95,
      w: 3.9,
      h: 1.55,
      fill: C.white,
      line: C.teal,
      titleColor: C.teal,
      bodyColor: C.grey,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addCalloutBox(slide, "Proof to trust", "Point to the proof that validates the call.", {
      x: 8.44,
      y: 1.95,
      w: 3.9,
      h: 1.55,
      fill: C.white,
      line: C.blue,
      titleColor: C.blue,
      bodyColor: C.grey,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addBulletList(slide, [
      "Keep the story to one recommendation.",
      "Move caveats to appendix or notes.",
    ], { x: M, y: 4.15, w: 5.6, maxWords: 20, fontSize: 18, step: 0.44 });
    addCalloutBox(slide, "Takeaway", "Give the room a decision path before detail arrives.", {
      x: 6.9,
      y: 4.0,
      w: 5.4,
      h: 1.5,
      fill: C.paper,
      titleColor: C.ink,
      bodyColor: C.grey,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addSourceFootnote(slide, "Source: Replace with the approved source list, timing, and assumption notes.");
    addContentFooter(slide, 2);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "A single number lands best when the commercial implication is stated beside it", { fontSize: 32 });
    addContextLine(slide, "Use this pattern for one metric that anchors the conversation.", { fontSize: 18 });
    addHeadlineMetric(slide, "24%", "Illustrative cycle-time reduction", "Pair the number with the action it supports.");
    addCalloutBox(slide, "Why it matters", "Link the metric to one business consequence.", {
      x: 6.1,
      y: 1.95,
      w: 3.0,
      h: 1.45,
      fill: C.white,
      line: C.line,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addCalloutBox(slide, "What drove it", "Name the levers behind the number.", {
      x: 9.35,
      y: 1.95,
      w: 3.0,
      h: 1.45,
      fill: C.white,
      line: C.line,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addCalloutBox(slide, "How to use it", "End with one implication for funding or sequencing.", {
      x: 6.1,
      y: 3.75,
      w: 6.25,
      h: 1.45,
      fill: C.paper,
      line: C.line,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addSourceFootnote(slide, "Source: Replace with the source and time period for the headline metric.");
    addContentFooter(slide, 3);
  }

  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 1, "Decision path", true);
    slide.addText("Use divider slides to reset the room before a new decision thread.", {
      x: M,
      y: 3.55,
      w: 6.0,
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
    addInsightTitle(slide, "Two-column slides work best when the decision sits left and the proof block stays disciplined right", { fontSize: 32 });
    addContextLine(slide, "This is the default pattern for executive decision slides with one supporting chart or framework.", { fontSize: 18 });
    addBulletList(slide, [
      "Open with the action or funding call.",
      "Use three short proof points, not an exhaustive list.",
      "Save technical detail for appendix material.",
    ], { x: M, y: 2.05, w: 5.2, maxWords: 30, fontSize: 18, step: 0.44 });
    addCalloutBox(slide, "Proof block", "Swap this area for a chart, matrix, or timeline. Keep labels direct, use sentence-case subtitles, and preserve whitespace.", {
      x: 6.85,
      y: 1.95,
      w: 5.65,
      h: 3.45,
      fill: C.paper,
      line: C.line,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addSourceFootnote(slide, "Source: Replace with chart source, assumptions, and cut date before sharing.");
    addContentFooter(slide, 5);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTitleLayoutArt(slide);
    addInsightTitle(slide, "Close with the decision, owner, and timing rather than a generic summary", { y: 2.35, w: 6.0, h: 1.0, fontSize: 32 });
    addContextLine(slide, "The final slide should make it obvious what happens next after the meeting.", { y: 4.2, w: 5.9, fontSize: 18 });
    addCalloutBox(slide, "Decision", "Confirm the call the team is being asked to make or endorse.", {
      x: M,
      y: 5.05,
      w: 1.85,
      h: 1.35,
      fill: C.white,
      line: C.orange,
      titleColor: C.orange,
      titleFontSize: 16,
      bodyFontSize: 14,
    });
    addCalloutBox(slide, "Owner", "Name the function or leader accountable for moving the action forward.", {
      x: 2.65,
      y: 5.05,
      w: 1.85,
      h: 1.35,
      fill: C.white,
      line: C.teal,
      titleColor: C.teal,
      titleFontSize: 16,
      bodyFontSize: 14,
    });
    addCalloutBox(slide, "Timing", "State the near-term milestone, board date, or follow-up window.", {
      x: 4.7,
      y: 5.05,
      w: 1.85,
      h: 1.35,
      fill: C.white,
      line: C.blue,
      titleColor: C.blue,
      titleFontSize: 16,
      bodyFontSize: 14,
    });
    addSourceFootnote(slide, "Source: Optional placeholder for meeting date, owner, or appendix reference when no external data is used.");
    addContentFooter(slide, 6);
  }

  return pres;
}

module.exports = { buildDeck };

if (require.main === module) {
  const out = "/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/positioning/zs-client-exec-scaffold-deck.pptx";
  buildDeck().writeFile({ fileName: out }).then(() => console.log("WROTE " + out));
}