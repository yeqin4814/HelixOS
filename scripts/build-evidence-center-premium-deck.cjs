const pptxgen = require("pptxgenjs");

function addEvidenceCenterSlides(pres) {
  const W = 13.33;
  const H = 7.5;
  const M = 0.7;

  const C = {
    bg: "0B1220",
    bgCard: "16203A",
    light: "F8FAFC",
    card: "FFFFFF",
    ink: "0F172A",
    paper: "E2E8F0",
    muted: "94A3B8",
    mutedDk: "64748B",
    emerald: "10B981",
    emeraldDk: "047857",
    sky: "0EA5E9",
    skyDk: "0369A1",
    purple: "A855F7",
    purpleDk: "7E22CE",
    amber: "F59E0B",
    amberDk: "B45309",
    rose: "E11D48",
    line: "E2E8F0",
  };

  const HEAD = "Georgia";
  const BODY = "Calibri";
  const shadow = () => ({ type: "outer", color: "0F172A", blur: 9, offset: 3, angle: 135, opacity: 0.16 });

  function eyebrow(slide, text, x, y, color) {
    slide.addText(text.toUpperCase(), {
      x, y, w: 10, h: 0.3, margin: 0,
      fontFace: BODY, fontSize: 12, bold: true, color, charSpacing: 3, align: "left",
    });
  }

  function pageNum(slide, n) {
    slide.addText(String(n).padStart(2, "0"), {
      x: W - 1.05, y: H - 0.48, w: 0.7, h: 0.28, margin: 0,
      align: "right", fontFace: BODY, fontSize: 10, color: C.mutedDk,
    });
  }

  function layerPill(slide, x, y, color, label, sub) {
    slide.addShape(pres.shapes.OVAL, { x, y, w: 0.26, h: 0.26, fill: { color } });
    slide.addText(label, { x: x + 0.36, y: y - 0.12, w: 3.7, h: 0.3, margin: 0, fontFace: BODY, fontSize: 14.5, bold: true, color: C.paper });
    slide.addText(sub, { x: x + 0.36, y: y + 0.16, w: 3.7, h: 0.28, margin: 0, fontFace: BODY, fontSize: 11, color: C.muted });
  }

  function card(slide, x, y, w, h, accent, title, body) {
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w, h, rectRadius: 0.07,
      fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow(),
    });
    slide.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.1, h, fill: { color: accent } });
    slide.addText(title, {
      x: x + 0.35, y: y + 0.16, w: w - 0.5, h: 0.36, margin: 0,
      fontFace: BODY, fontSize: 16, bold: true, color: C.ink,
    });
    slide.addText(body, {
      x: x + 0.35, y: y + 0.52, w: w - 0.55, h: h - 0.7, margin: 0,
      fontFace: BODY, fontSize: 12.5, color: C.mutedDk, lineSpacingMultiple: 1.1,
    });
  }

  // Slide 1: Title (dark)
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };

    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.emerald } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.sky } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.purple } });

    eyebrow(s, "Helix OS  ·  Evidence Center", M, 1.0, C.muted);

    s.addText("Evidence Center:\nportfolio strategy powered by evidence", {
      x: M, y: 1.45, w: 10.6, h: 1.9, margin: 0,
      fontFace: HEAD, fontSize: 40, bold: true, color: C.paper, lineSpacingMultiple: 1.02,
    });

    s.addText(
      "Connect IEP direction, Medical Intelligence, and Scientific Insights into one governed decision workflow for study prioritization, hypothesis framing, and execution readiness.",
      {
        x: M, y: 3.6, w: 10.6, h: 0.95, margin: 0,
        fontFace: BODY, fontSize: 15.5, color: C.muted, lineSpacingMultiple: 1.14,
      }
    );

    layerPill(s, M, 5.2, C.emerald, "Evidence Agent", "connects and reasons across domains");
    layerPill(s, M + 4.2, 5.2, C.sky, "Foresight", "stress-tests decisions under uncertainty");
    layerPill(s, M + 8.4, 5.2, C.purple, "Execution Tools", "cohort builder + variable library");

    s.addShape(pres.shapes.LINE, { x: M, y: 6.28, w: 12.0, h: 0, line: { color: "27324A", width: 1 } });
    s.addText("Executive overview and positioning", {
      x: M, y: 6.45, w: 12, h: 0.3, margin: 0,
      fontFace: HEAD, fontSize: 15, italic: true, color: C.muted,
    });
  }

  // Slide 2: Why now
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Why now", M, 0.55, C.rose);
    s.addText("The bottleneck is no longer model capability", {
      x: M, y: 0.85, w: 12, h: 0.75, margin: 0,
      fontFace: HEAD, fontSize: 29, bold: true, color: C.ink,
    });

    s.addText("Current state (fragmented)", {
      x: M, y: 1.7, w: 4.5, h: 0.3, margin: 0,
      fontFace: BODY, fontSize: 12, bold: true, color: C.rose,
    });
    s.addText("Target state (connected)", {
      x: 6.95, y: 1.7, w: 4.5, h: 0.3, margin: 0,
      fontFace: BODY, fontSize: 12, bold: true, color: C.emeraldDk,
    });

    // Left: disconnected evidence islands
    const islands = [
      [1.2, 2.5, "IEP"],
      [3.0, 3.6, "Med Intel"],
      [1.9, 4.8, "Scientific"],
    ];
    islands.forEach((n) => {
      s.addShape(pres.shapes.OVAL, {
        x: n[0], y: n[1], w: 1.6, h: 1.0,
        fill: { color: "FEE2E2" }, line: { color: "FCA5A5", width: 1.2 },
      });
      s.addText(n[2], {
        x: n[0], y: n[1] + 0.33, w: 1.6, h: 0.28, margin: 0,
        fontFace: BODY, fontSize: 12, bold: true, color: "991B1B", align: "center",
      });
    });
    s.addShape(pres.shapes.LINE, { x: 2.7, y: 3.05, w: 0.35, h: 0.5, line: { color: "FCA5A5", width: 1, dashType: "dot" } });
    s.addShape(pres.shapes.LINE, { x: 2.2, y: 3.95, w: -0.2, h: 0.8, line: { color: "FCA5A5", width: 1, dashType: "dot" } });

    s.addText("Manual synthesis\nlate alignment", {
      x: 1.15, y: 6.05, w: 3.7, h: 0.45, margin: 0,
      fontFace: BODY, fontSize: 11.5, color: C.mutedDk, align: "center",
    });

    // Middle transformation arrow
    s.addShape(pres.shapes.CHEVRON, {
      x: 5.45, y: 3.55, w: 1.15, h: 0.95,
      fill: { color: "CBD5E1" }, line: { color: "CBD5E1", width: 1 },
    });
    s.addText("Evidence\nAgent", {
      x: 5.35, y: 4.65, w: 1.35, h: 0.45, margin: 0,
      fontFace: BODY, fontSize: 10.5, bold: true, color: C.skyDk, align: "center",
    });

    // Right: connected decision system
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 7.1, y: 2.2, w: 4.9, h: 3.75, rectRadius: 0.08,
      fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow(),
    });
    s.addShape(pres.shapes.OVAL, { x: 8.85, y: 2.95, w: 1.5, h: 1.0, fill: { color: "DCFCE7" }, line: { color: "86EFAC", width: 1 } });
    s.addText("Decision\nCore", {
      x: 8.85, y: 3.23, w: 1.5, h: 0.45, margin: 0,
      fontFace: BODY, fontSize: 11.5, bold: true, color: C.emeraldDk, align: "center",
    });
    const spokes = [
      [7.45, 2.65, "IEP"],
      [10.25, 2.65, "Med Intel"],
      [7.45, 4.45, "Scientific"],
      [10.25, 4.45, "Execution"],
    ];
    spokes.forEach((p) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: p[0], y: p[1], w: 1.25, h: 0.6, rectRadius: 0.06,
        fill: { color: "EFF6FF" }, line: { color: "BFDBFE", width: 1 },
      });
      s.addText(p[2], {
        x: p[0], y: p[1] + 0.17, w: 1.25, h: 0.2, margin: 0,
        fontFace: BODY, fontSize: 10.5, bold: true, color: C.skyDk, align: "center",
      });
    });
    s.addShape(pres.shapes.LINE, { x: 8.75, y: 3.2, w: 0.4, h: 0.15, line: { color: "94A3B8", width: 1.2 } });
    s.addShape(pres.shapes.LINE, { x: 10.1, y: 3.2, w: 0.2, h: 0.15, line: { color: "94A3B8", width: 1.2 } });
    s.addShape(pres.shapes.LINE, { x: 8.75, y: 3.75, w: 0.4, h: 0.85, line: { color: "94A3B8", width: 1.2 } });
    s.addShape(pres.shapes.LINE, { x: 10.1, y: 3.75, w: 0.2, h: 0.85, line: { color: "94A3B8", width: 1.2 } });

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 7.35, y: 5.35, w: 4.45, h: 0.58, rectRadius: 0.06,
      fill: { color: "EEF2FF" }, line: { color: "C7D2FE", width: 1 },
    });
    s.addText("Connected signals -> faster, defensible decisions", {
      x: 7.55, y: 5.52, w: 4.05, h: 0.24, margin: 0,
      fontFace: BODY, fontSize: 11, bold: true, color: "3730A3", align: "center",
    });

    pageNum(s, 2);
  }

  // Slide 3: Positioning statement
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Positioning", M, 0.55, C.skyDk);
    s.addText("The evidence decision layer for Medical Affairs and Clinical Development", {
      x: M, y: 0.85, w: 12, h: 0.78, margin: 0,
      fontFace: HEAD, fontSize: 26.5, bold: true, color: C.ink,
    });

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: M, y: 1.85, w: 11.93, h: 2.38, rectRadius: 0.08,
      fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow(),
    });

    s.addText(
      "Evidence Center unifies IEP direction, Medical Intelligence, and Scientific Insights into one governed workflow that continuously ranks study opportunities, proposes defensible hypotheses, and operationalizes execution with reusable cohort and variable assets.",
      {
        x: M + 0.45, y: 2.25, w: 11.1, h: 1.45, margin: 0,
        fontFace: BODY, fontSize: 17, color: C.ink, lineSpacingMultiple: 1.16,
      }
    );

    const cols = [
      ["Prioritize", "Rank opportunities by strategic fit and evidence quality", C.emerald],
      ["Hypothesize", "Translate mixed signals into testable decision hypotheses", C.sky],
      ["Execute", "Deliver cohort-ready and variable-ready study packages", C.purple],
    ];

    cols.forEach((cRow, i) => {
      const cw = 3.72;
      const x = M + i * (cw + 0.38);
      card(s, x, 4.55, cw, 1.35, cRow[2], cRow[0], cRow[1]);
    });

    pageNum(s, 3);
  }

  // Slide 4: Dot-connecting model
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Operating model", M, 0.55, C.emeraldDk);
    s.addText("Evidence Agent connects the three signal systems", {
      x: M, y: 0.85, w: 12, h: 0.75, margin: 0,
      fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
    });

    const y = 1.95;
    const cw = 3.72;
    card(s, M, y, cw, 2.15, C.emerald, "IEP intent", "Strategic priorities\nDecision constraints\nEvidence objectives");
    card(s, M + 4.1, y, cw, 2.15, C.sky, "Medical intelligence", "External readouts\nCompetitive movement\nSignal shifts");
    card(s, M + 8.2, y, 3.73, 2.15, C.purple, "Scientific insights", "Mechanistic evidence\nMethod quality\nConfidence profile");

    s.addShape(pres.shapes.CHEVRON, {
      x: 6.35, y: 4.25, w: 0.65, h: 0.35,
      fill: { color: "CBD5E1" }, line: { color: "CBD5E1", width: 1 },
    });

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 2.25, y: 4.7, w: 8.8, h: 1.15, rectRadius: 0.08,
      fill: { color: "EEF2FF" }, line: { color: "C7D2FE", width: 1 }, shadow: shadow(),
    });
    s.addText("Evidence Agent recommendation packet", {
      x: 2.65, y: 4.93, w: 8.0, h: 0.35, margin: 0,
      fontFace: BODY, fontSize: 16, bold: true, color: "3730A3", align: "center",
    });
    s.addText("Priority ranking + hypothesis options + execution path + confidence rationale", {
      x: 2.65, y: 5.28, w: 8.0, h: 0.28, margin: 0,
      fontFace: BODY, fontSize: 12.5, color: C.mutedDk, align: "center",
    });

    pageNum(s, 4);
  }

  // Slide 5: Lifecycle guidance
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Decision loop", M, 0.55, C.purpleDk);
    s.addText("From portfolio signal to execution package", {
      x: M, y: 0.85, w: 12, h: 0.75, margin: 0,
      fontFace: HEAD, fontSize: 28, bold: true, color: C.ink,
    });

    // Product-vision pipeline diagram
    const nodes = [
      [M, 2.35, 3.5, 2.15, C.emerald, "Prioritize", "Portfolio ranking"],
      [M + 4.22, 2.35, 3.5, 2.15, C.sky, "Hypothesize", "Decision hypotheses"],
      [M + 8.44, 2.35, 3.5, 2.15, C.purple, "Execute", "Cohort + variable package"],
    ];
    nodes.forEach((n, i) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: n[0], y: n[1], w: n[2], h: n[3], rectRadius: 0.08,
        fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow(),
      });
      s.addShape(pres.shapes.RECTANGLE, { x: n[0], y: n[1], w: n[2], h: 0.12, fill: { color: n[4] } });
      s.addShape(pres.shapes.OVAL, { x: n[0] + 0.25, y: n[1] + 0.35, w: 0.38, h: 0.38, fill: { color: n[4] } });
      s.addText(String(i + 1), {
        x: n[0] + 0.25, y: n[1] + 0.39, w: 0.38, h: 0.28, margin: 0,
        fontFace: BODY, fontSize: 13, bold: true, color: "FFFFFF", align: "center",
      });
      s.addText(n[5], {
        x: n[0] + 0.75, y: n[1] + 0.31, w: 2.55, h: 0.32, margin: 0,
        fontFace: BODY, fontSize: 17, bold: true, color: C.ink,
      });
      s.addText(n[6], {
        x: n[0] + 0.75, y: n[1] + 0.72, w: 2.55, h: 0.26, margin: 0,
        fontFace: BODY, fontSize: 11.5, color: C.mutedDk,
      });
    });

    s.addShape(pres.shapes.CHEVRON, { x: M + 3.72, y: 3.1, w: 0.35, h: 0.6, fill: { color: "CBD5E1" }, line: { color: "CBD5E1", width: 1 } });
    s.addShape(pres.shapes.CHEVRON, { x: M + 7.94, y: 3.1, w: 0.35, h: 0.6, fill: { color: "CBD5E1" }, line: { color: "CBD5E1", width: 1 } });

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: M, y: 5.0, w: 11.94, h: 1.4, rectRadius: 0.08,
      fill: { color: "F8FAFC" }, line: { color: C.line, width: 1 },
    });
    s.addText("Closed-loop learning", {
      x: M + 0.35, y: 5.2, w: 2.5, h: 0.28, margin: 0,
      fontFace: BODY, fontSize: 12, bold: true, color: C.skyDk,
    });
    s.addText("Execution outcomes feed back into prioritization quality and hypothesis calibration, increasing decision velocity and confidence over time.", {
      x: M + 0.35, y: 5.5, w: 11.2, h: 0.62, margin: 0,
      fontFace: BODY, fontSize: 12.5, color: C.mutedDk, lineSpacingMultiple: 1.1,
    });

    pageNum(s, 5);
  }

  // Slide 6: Foresight
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Future-proofing", M, 0.55, C.amberDk);
    s.addText("Foresight capability: prepare before evidence shifts", {
      x: M, y: 0.85, w: 12, h: 0.75, margin: 0,
      fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
    });

    // Scenario cone diagram
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: M, y: 1.95, w: 7.65, h: 4.2, rectRadius: 0.08,
      fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow(),
    });
    s.addText("Scenario cone", {
      x: M + 0.35, y: 2.15, w: 2.0, h: 0.24, margin: 0,
      fontFace: BODY, fontSize: 11.5, bold: true, color: C.mutedDk,
    });

    // Base timeline axis
    s.addShape(pres.shapes.LINE, { x: M + 0.7, y: 5.4, w: 6.5, h: 0, line: { color: "94A3B8", width: 1.2 } });
    s.addText("Now", { x: M + 0.55, y: 5.5, w: 0.8, h: 0.2, margin: 0, fontFace: BODY, fontSize: 9.5, color: C.mutedDk });
    s.addText("+90d", { x: M + 3.2, y: 5.5, w: 0.8, h: 0.2, margin: 0, fontFace: BODY, fontSize: 9.5, color: C.mutedDk });
    s.addText("+180d", { x: M + 6.25, y: 5.5, w: 1.0, h: 0.2, margin: 0, fontFace: BODY, fontSize: 9.5, color: C.mutedDk });

    // Cone paths
    s.addShape(pres.shapes.LINE, { x: M + 0.95, y: 4.35, w: 5.95, h: -1.4, line: { color: "86EFAC", width: 2 } });
    s.addShape(pres.shapes.LINE, { x: M + 0.95, y: 4.35, w: 5.95, h: 0, line: { color: "38BDF8", width: 2 } });
    s.addShape(pres.shapes.LINE, { x: M + 0.95, y: 4.35, w: 5.95, h: 1.35, line: { color: "C084FC", width: 2 } });

    s.addText("Upside", { x: M + 6.2, y: 2.95, w: 1.1, h: 0.2, margin: 0, fontFace: BODY, fontSize: 10.5, bold: true, color: C.emeraldDk, align: "right" });
    s.addText("Base", { x: M + 6.2, y: 4.26, w: 1.1, h: 0.2, margin: 0, fontFace: BODY, fontSize: 10.5, bold: true, color: C.skyDk, align: "right" });
    s.addText("Downside", { x: M + 6.2, y: 5.57, w: 1.1, h: 0.2, margin: 0, fontFace: BODY, fontSize: 10.5, bold: true, color: C.purpleDk, align: "right" });

    // Right: action stack
    const ax = M + 7.95;
    card(s, ax, 1.95, 3.98, 0.95, C.emerald, "Stress-test priorities", "Rank choices that stay robust across scenarios");
    card(s, ax, 3.02, 3.98, 0.95, C.sky, "Pressure-test hypotheses", "Surface assumptions that break under variance");
    card(s, ax, 4.09, 3.98, 0.95, C.purple, "Trigger preemptive actions", "Move earlier on high-regret decisions");
    card(s, ax, 5.16, 3.98, 0.95, C.amber, "Produce playbook", "Now / next / monitor actions with owners");

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: M, y: 6.05, w: 11.93, h: 0.52, rectRadius: 0.05,
      fill: { color: "FEF3C7" }, line: { color: C.amber, width: 1 },
    });
    s.addText("This is decision preparedness, not prediction theater.", {
      x: M + 0.35, y: 6.18, w: 11.2, h: 0.24, margin: 0,
      fontFace: BODY, fontSize: 12, bold: true, color: C.amberDk, align: "center",
    });

    pageNum(s, 6);
  }

  // Slide 7: Agentic tools
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Execution layer", M, 0.55, C.skyDk);
    s.addText("Agentic tools that compress study setup time", {
      x: M, y: 0.85, w: 12, h: 0.75, margin: 0,
      fontFace: HEAD, fontSize: 27, bold: true, color: C.ink,
    });

    card(
      s, M, 1.95, 5.8, 2.55, C.emerald,
      "Cohort Builder",
      "Builds target cohorts directly from hypothesis intent.\n\n• Eligibility logic composition\n• Feasibility checks\n• Iterative refinement with clinical and data teams"
    );

    card(
      s, M + 6.13, 1.95, 5.8, 2.55, C.purple,
      "Variable Library",
      "Creates reusable variable definitions with scientific and governance metadata.\n\n• Semantic normalization\n• Cross-study reuse\n• Traceable lineage"
    );

    card(
      s, M, 4.75, 11.93, 1.2, C.sky,
      "Combined impact",
      "From hypothesis to analysis-ready package faster: reusable cohorts and variables reduce cycle time, improve reproducibility, and tighten execution consistency."
    );

    pageNum(s, 7);
  }

  // Slide 8: Borrowed patterns
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Narrative transfer", M, 0.55, C.emeraldDk);
    s.addText("What we carried forward from Quality Center and Data Council", {
      x: M, y: 0.85, w: 12, h: 0.75, margin: 0,
      fontFace: HEAD, fontSize: 26, bold: true, color: C.ink,
    });

    // Capability blueprint map
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: M, y: 1.95, w: 11.93, h: 4.65, rectRadius: 0.08,
      fill: { color: C.card }, line: { color: C.line, width: 1 }, shadow: shadow(),
    });

    const zones = [
      [M + 0.45, 2.35, 3.45, 1.45, C.emerald, "Business framing", "Pain -> value -> operating proof"],
      [M + 4.25, 2.35, 3.45, 1.45, C.sky, "Specialist agents", "Focused roles, orchestrated outcomes"],
      [M + 8.05, 2.35, 3.45, 1.45, C.purple, "Governance boundary", "Deterministic controls around AI"],
      [M + 2.35, 4.2, 3.45, 1.45, C.amber, "Scorecard discipline", "Named owners and baseline cadence"],
      [M + 6.15, 4.2, 3.45, 1.45, C.emerald, "Wave rollout", "Connect -> Prove -> Scale"],
    ];
    zones.forEach((z) => {
      card(s, z[0], z[1], z[2], z[3], z[4], z[5], z[6]);
    });

    // Connectors to show synthesis
    s.addShape(pres.shapes.LINE, { x: M + 3.9, y: 3.08, w: 0.35, h: 0, line: { color: "CBD5E1", width: 1.2 } });
    s.addShape(pres.shapes.LINE, { x: M + 7.7, y: 3.08, w: 0.35, h: 0, line: { color: "CBD5E1", width: 1.2 } });
    s.addShape(pres.shapes.LINE, { x: M + 4.0, y: 3.8, w: -0.6, h: 0.55, line: { color: "CBD5E1", width: 1.2 } });
    s.addShape(pres.shapes.LINE, { x: M + 8.0, y: 3.8, w: 0.6, h: 0.55, line: { color: "CBD5E1", width: 1.2 } });

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: M + 4.75, y: 5.92, w: 2.35, h: 0.45, rectRadius: 0.05,
      fill: { color: "EEF2FF" }, line: { color: "C7D2FE", width: 1 },
    });
    s.addText("Evidence Center pattern set", {
      x: M + 4.88, y: 6.05, w: 2.1, h: 0.2, margin: 0,
      fontFace: BODY, fontSize: 10.5, bold: true, color: "3730A3", align: "center",
    });

    pageNum(s, 8);
  }

  // Slide 9: Scorecard + roadmap
  {
    const s = pres.addSlide();
    s.background = { color: C.light };

    eyebrow(s, "Operating proof", M, 0.55, C.purpleDk);
    s.addText("90-day KPI-backed rollout", {
      x: M, y: 0.85, w: 12, h: 0.75, margin: 0,
      fontFace: HEAD, fontSize: 29, bold: true, color: C.ink,
    });

    card(s, M, 1.95, 3.72, 2.85, C.emerald, "Wave 1 — Connect", "Link IEP, Medical Intelligence, and Scientific Insights.\n\nActivate Evidence Agent baseline synthesis and governance telemetry.");
    card(s, M + 4.1, 1.95, 3.72, 2.85, C.sky, "Wave 2 — Prove", "Enable foresight scenarios and track prioritization/hypothesis quality metrics with reviewer confidence checks.");
    card(s, M + 8.2, 1.95, 3.73, 2.85, C.purple, "Wave 3 — Scale", "Expand cohort/variable reuse and operationalize a governance-ready runbook across teams.");

    const metrics = [
      ["Study prioritization cycle time", "-30%"],
      ["Hypothesis refinement iterations", "-25%"],
      ["Time to cohort-ready specification", "-35%"],
      ["Variable reuse rate", "+40%"],
    ];
    metrics.forEach((mRow, i) => {
      const x = M + (i % 2) * 6.06;
      const y = 5.05 + Math.floor(i / 2) * 0.72;
      card(s, x, y, 5.87, 0.62, [C.emerald, C.sky, C.purple, C.amber][i], mRow[0], "90-day target: " + mRow[1]);
    });

    pageNum(s, 9);
  }

  // Slide 10: Close (dark)
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };

    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H / 3, fill: { color: C.emerald } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H / 3, w: 0.22, h: H / 3, fill: { color: C.sky } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: (2 * H) / 3, w: 0.22, h: H / 3, fill: { color: C.purple } });

    eyebrow(s, "Decision ask", M, 0.95, C.amber);
    s.addText("Approve Evidence Center as a strategic decision layer", {
      x: M, y: 1.25, w: 12, h: 0.95, margin: 0,
      fontFace: HEAD, fontSize: 34, bold: true, color: C.paper,
    });

    const asks = [
      ["Positioning", "Adopt Evidence Center narrative: connect signals, guide decisions, accelerate governed execution.", C.emerald],
      ["Investment focus", "Prioritize Evidence Agent, Foresight, Cohort Builder, and Variable Library as the core differentiators.", C.sky],
      ["Execution cadence", "Commit to 90-day KPI review rhythm with named metric owners and governance checkpoints.", C.purple],
    ];

    asks.forEach((a, i) => {
      card(s, M, 2.55 + i * 1.14, 11.93, 0.98, a[2], a[0], a[1]);
    });

    s.addShape(pres.shapes.LINE, { x: M, y: 6.2, w: 12.0, h: 0, line: { color: "27324A", width: 1 } });
    s.addText("Evidence Center turns evidence from reporting artifact into portfolio steering capability.", {
      x: M, y: 6.35, w: 12, h: 0.42, margin: 0,
      fontFace: HEAD, fontSize: 16.5, italic: true, color: C.paper,
    });

    pageNum(s, 10);
  }
}

function build() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.title = "Evidence Center — Overview and Positioning";
  pres.subject = "Evidence Center premium positioning deck";
  pres.company = "Helix OS";

  addEvidenceCenterSlides(pres);

  return pres.writeFile({ fileName: "artifacts/evidence-center-overview-positioning-deck.pptx" })
    .then(() => {
      console.log("WROTE artifacts/evidence-center-overview-positioning-deck.pptx");
    });
}

if (require.main === module) {
  build().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { addEvidenceCenterSlides, build };