/**
 * Helix OS intro deck for internal ZS team (v2).
 * Build:
 *   node docs/positioning/build-zs-helix-intro-internal-deck.cjs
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

const { M, C, W, H, TITLE_FONT, BODY_FONT } = TOKENS;
const SHAPES = new pptxgen().shapes;

function addKpiTile(slide, x, y, title, metric, detail, color) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x,
    y,
    w: 3.85,
    h: 2.05,
    rectRadius: 0.06,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y,
    w: 3.85,
    h: 0.1,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(title, {
    x: x + 0.2,
    y: y + 0.22,
    w: 3.45,
    h: 0.28,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 14,
    bold: true,
    color: C.ink,
    align: "center",
  });
  slide.addText(metric, {
    x: x + 0.2,
    y: y + 0.62,
    w: 3.45,
    h: 0.52,
    margin: 0,
    fontFace: TITLE_FONT,
    fontSize: 30,
    bold: true,
    color,
    align: "center",
  });
  slide.addText(detail, {
    x: x + 0.25,
    y: y + 1.28,
    w: 3.35,
    h: 0.6,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 12,
    color: C.grey,
    align: "center",
    valign: "mid",
  });
}

function addLifecycleNode(slide, x, title, body, color) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x,
    y: 2.25,
    w: 2.75,
    h: 2.4,
    rectRadius: 0.06,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y: 2.25,
    w: 2.75,
    h: 0.1,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(title, {
    x: x + 0.2,
    y: 2.5,
    w: 2.35,
    h: 0.4,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 15,
    bold: true,
    color: C.ink,
    align: "center",
  });
  slide.addText(body, {
    x: x + 0.2,
    y: 3.0,
    w: 2.35,
    h: 1.45,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 12,
    color: C.grey,
    align: "center",
    valign: "mid",
  });
}

function addArrow(slide, x, y, w, color = C.grey) {
  slide.addShape(SHAPES.CHEVRON, {
    x,
    y,
    w,
    h: 0.28,
    fill: { color },
    line: { color, width: 0 },
    adjustPoint: 0.63,
  });
}

function addPersonaRow(slide, y, persona, pain, message, color) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x: M,
    y,
    w: 12.15,
    h: 0.95,
    rectRadius: 0.05,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x: M,
    y,
    w: 0.1,
    h: 0.95,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(persona, {
    x: M + 0.2,
    y: y + 0.14,
    w: 2.3,
    h: 0.3,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 14,
    bold: true,
    color: C.ink,
  });
  slide.addText(pain, {
    x: M + 2.7,
    y: y + 0.14,
    w: 4.45,
    h: 0.56,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 12,
    color: C.grey,
  });
  slide.addText(message, {
    x: M + 7.4,
    y: y + 0.14,
    w: 4.45,
    h: 0.56,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 12,
    color: C.ink,
  });
}

function addRoadmapPhase(slide, x, phase, when, outcome, color) {
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x,
    y: 2.1,
    w: 2.85,
    h: 3.05,
    rectRadius: 0.06,
    fill: { color: C.white },
    line: { color: C.line, width: 1 },
  });
  slide.addShape(SHAPES.RECTANGLE, {
    x,
    y: 2.1,
    w: 2.85,
    h: 0.1,
    fill: { color },
    line: { color, width: 0 },
  });
  slide.addText(phase, {
    x: x + 0.2,
    y: 2.35,
    w: 2.45,
    h: 0.32,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 15,
    bold: true,
    color: C.ink,
    align: "center",
  });
  slide.addText(when, {
    x: x + 0.2,
    y: 2.75,
    w: 2.45,
    h: 0.26,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 11,
    bold: true,
    color: C.grey,
    align: "center",
  });
  slide.addText(outcome, {
    x: x + 0.2,
    y: 3.15,
    w: 2.45,
    h: 1.75,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 12,
    color: C.grey,
    align: "center",
    valign: "mid",
  });
}

function buildDeck() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.company = "Helix OS";
  pres.subject = "Helix OS intro for internal ZS team";
  pres.title = "Helix OS intro for internal ZS team";
  pres.lang = "en-US";

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTitleLayoutArt(slide);
    ensureTitleLength("Helix OS gives pharma teams trusted evidence before every AI decision");
    slide.addText("Internal ZS enablement deck", {
      x: M,
      y: 0.6,
      w: 1.65,
      h: 1.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 1,
      color: C.white,
    });
    slide.addText("Helix OS gives pharma teams trusted evidence before every AI decision", {
      x: M,
      y: 2.34,
      w: 6.35,
      h: 1.8,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 35,
      bold: true,
      color: C.ink,
      lineSpacingMultiple: 1.0,
    });
    slide.addText("Prepared for internal ZS team", {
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
    slide.addText("Purpose: tighten story, sharpen buyer mapping, and support first lighthouse pursuits.", {
      x: M,
      y: 5.59,
      w: 6.35,
      h: 0.34,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 10,
      color: C.grey,
    });
    slide.addText("Helix OS x ZS", {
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
    addInsightTitle(slide, "Executive takeaway: Helix converts fragmented data operations into one trusted decision system", { fontSize: 31 });
    addContextLine(slide, "Why this matters for ZS pursuit teams now.", { fontSize: 18 });
    addKpiTile(slide, M, 2.0, "Time lost in handoffs", "20-40%", "Programs spend meaningful time reconciling broken context.", C.orange);
    addKpiTile(slide, 4.73, 2.0, "Governance rework", "2-3x", "Late policy checks force rework across analytics and clinical teams.", C.teal);
    addKpiTile(slide, 8.86, 2.0, "AI trust gap", "High", "Models move faster than evidence controls in many environments.", C.blue);
    addCalloutBox(slide, "Helix thesis", "Unify intake, access, quality, and lineage so every downstream decision is defensible.", {
      x: M,
      y: 4.45,
      w: 12.2,
      h: 1.05,
      fill: C.paper,
      titleFontSize: 17,
      bodyFontSize: 15,
      maxWords: 13,
    });
    addSourceFootnote(slide, "Source: Internal Helix discovery synthesis across governance, quality, and AI workflows.");
    addContentFooter(slide, 2);
  }

  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 1, "What breaks today", true);
    slide.addText("Frame current-state pain in business terms before discussing architecture.", {
      x: M,
      y: 3.58,
      w: 7.2,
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
    addInsightTitle(slide, "Three operating failures repeatedly slow outcomes and dilute trust", { fontSize: 32 });
    addContextLine(slide, "Use this slide to diagnose before proposing solution.", { fontSize: 18 });
    addCalloutBox(slide, "Failure 1", "Request intake is local, inconsistent, and detached from prior choices.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 1.95,
      line: C.orange,
      titleColor: C.orange,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 12,
    });
    addCalloutBox(slide, "Failure 2", "Access and legal checks occur late, after teams already commit effort.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 1.95,
      line: C.teal,
      titleColor: C.teal,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 12,
    });
    addCalloutBox(slide, "Failure 3", "Data quality proof is manual and not tied to use-case context.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 1.95,
      line: C.blue,
      titleColor: C.blue,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 12,
    });
    addCalloutBox(slide, "Net effect", "Teams move slower, spend more, and hesitate to operationalize AI outputs.", {
      x: M,
      y: 4.25,
      w: 12.2,
      h: 1.2,
      fill: C.paper,
      titleFontSize: 18,
      bodyFontSize: 16,
      maxWords: 12,
    });
    addSourceFootnote(slide, "Source: Helix cross-functional diagnostics from data council, quality, and protocol workflows.");
    addContentFooter(slide, 4);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Helix solution loop: decide, access, certify, and deploy trusted evidence", { fontSize: 31 });
    addContextLine(slide, "The value is continuity across the lifecycle, not isolated tooling.", { fontSize: 18 });
    addLifecycleNode(slide, M, "Decide", "Data Council ranks demand, reuse, and ROI before investment.", C.orange);
    addLifecycleNode(slide, 3.6, "Access", "Marketplace provisions governed data and synthetic preview paths.", C.teal);
    addLifecycleNode(slide, 6.6, "Certify", "Quality Center scores intrinsic quality and use-case fit.", C.blue);
    addLifecycleNode(slide, 9.6, "Deploy", "Evidence reaches AI, RWE, and submissions with lineage.", C.green);
    addArrow(slide, 3.2, 3.32, 0.32);
    addArrow(slide, 6.2, 3.32, 0.32);
    addArrow(slide, 9.2, 3.32, 0.32);
    addCalloutBox(slide, "Control principle", "Model suggests; deterministic domain controls make the decision at every boundary.", {
      x: M,
      y: 5.05,
      w: 12.2,
      h: 0.82,
      fill: C.paper,
      titleFontSize: 16,
      bodyFontSize: 14,
      maxWords: 13,
    });
    addSourceFootnote(slide, "Source: Helix architecture principles and verdict-boundary operating model.");
    addContentFooter(slide, 5);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Buyer map: lead with persona-specific pain and an explicit business decision", { fontSize: 31 });
    addContextLine(slide, "Tailor by buyer authority.", { fontSize: 18 });
    addPersonaRow(
      slide,
      1.95,
      "CDO / Data strategy",
      "Cannot rank requests consistently.",
      "Lead with portfolio governance and reuse ROI.",
      C.orange
    );
    addPersonaRow(
      slide,
      3.05,
      "Clinical leadership",
      "Feasibility evidence arrives too late.",
      "Lead with faster protocol iteration confidence.",
      C.teal
    );
    addPersonaRow(
      slide,
      4.15,
      "Safety / PV",
      "Signal review lacks confidence traceability.",
      "Lead with lineage-backed escalation discipline.",
      C.blue
    );
    addPersonaRow(
      slide,
      5.25,
      "Governance / Legal",
      "Access decisions are fragmented.",
      "Lead with contract-safe policy-first provisioning.",
      C.green
    );
    addSourceFootnote(slide, "Source: Helix persona model and workspace routing across enterprise stakeholders.");
    addContentFooter(slide, 6);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Commercial wedge strategy: land one high-pain workflow, then expand through adjacent modules", { fontSize: 30 });
    addContextLine(slide, "Avoid broad transformation pitch in first cycle.", { fontSize: 18 });
    addCalloutBox(slide, "Wedge 1", "Cohort feasibility and protocol design loop for clinical programs.", {
      x: M,
      y: 2.0,
      w: 3.9,
      h: 1.9,
      line: C.orange,
      titleColor: C.orange,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addCalloutBox(slide, "Wedge 2", "Data request triage and reuse governance for CDO office.", {
      x: 4.73,
      y: 2.0,
      w: 3.9,
      h: 1.9,
      line: C.teal,
      titleColor: C.teal,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 10,
    });
    addCalloutBox(slide, "Wedge 3", "Quality certification before AI model and dossier decisions.", {
      x: 8.86,
      y: 2.0,
      w: 3.45,
      h: 1.9,
      line: C.blue,
      titleColor: C.blue,
      titleFontSize: 17,
      bodyFontSize: 14,
      maxWords: 9,
    });
    addCalloutBox(slide, "Proof expectation", "Track cycle-time reduction, governance reopen rate, and adoption depth by module.", {
      x: M,
      y: 4.2,
      w: 12.2,
      h: 1.15,
      fill: C.paper,
      titleFontSize: 17,
      bodyFontSize: 15,
      maxWords: 11,
    });
    addSourceFootnote(slide, "Source: Helix rollout sequencing and module expansion strategy for enterprise adoption.");
    addContentFooter(slide, 7);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Roadmap: phased delivery from grounded intake to governed scale", { fontSize: 31 });
    addContextLine(slide, "Use as the default execution frame in internal and client discussions.", { fontSize: 18 });
    addRoadmapPhase(slide, M, "Phase 1", "0-60 days", "Intake contract, intent schema, and initial semantic grounding.", C.orange);
    addRoadmapPhase(slide, 3.68, "Phase 2", "60-120 days", "Agentic builder, guided iterations, and feasibility feedback loops.", C.teal);
    addRoadmapPhase(slide, 6.76, "Phase 3", "120-180 days", "Quality gate hardening, evidence memo workflow, and governance hooks.", C.blue);
    addRoadmapPhase(slide, 9.84, "Phase 4", "180+ days", "Cross-workspace scale, operating cadence, and executive scorecard layer.", C.green);
    addSourceFootnote(slide, "Source: Helix milestone sequencing and current phase execution roadmap.");
    addContentFooter(slide, 8);
  }

  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "Internal ZS action plan for the next 30 days", { fontSize: 32 });
    addContextLine(slide, "Drive consistency across story, qualification, and pilot execution.", { fontSize: 18 });
    addBulletList(slide, [
      "Finalize one master talk track plus persona variants.",
      "Build a lightweight qualification checklist for wedge fit.",
      "Run two lighthouse pursuits with weekly evidence review.",
      "Package metrics into a reusable pursuit dashboard.",
    ], { x: M, y: 2.0, w: 6.7, maxWords: 32, fontSize: 17, step: 0.42 });
    addCalloutBox(slide, "Leadership decision", "Confirm target accounts, owning leads, and escalation path for pilot blockers.", {
      x: 7.05,
      y: 2.0,
      w: 5.25,
      h: 2.7,
      fill: C.paper,
      titleFontSize: 18,
      bodyFontSize: 16,
      maxWords: 12,
    });
    addSourceFootnote(slide, "Source: Internal ZS enablement plan assumptions for Helix OS pursuit execution.");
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
    slide.addText("Internal ZS working session: Helix OS", {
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

  return pres;
}

module.exports = { buildDeck };

if (require.main === module) {
  const out = "/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/positioning/zs-helix-intro-internal-deck.pptx";
  buildDeck().writeFile({ fileName: out }).then(() => console.log("WROTE " + out));
}
