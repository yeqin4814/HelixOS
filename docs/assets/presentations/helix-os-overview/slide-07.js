const pptxgen = require("pptxgenjs");

const slideConfig = {
  type: 'content',
  index: 7,
  title: 'Synthesis & Agentic Reasoning: The Roundtable'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  slide.background = { color: theme.bg };

  // Header
  slide.addText(slideConfig.title, {
    x: 0.5, y: 0.4, w: 9, h: 0.6,
    fontSize: 28, fontFace: "Arial",
    color: theme.accent, bold: true
  });

  // Features
  const points = [
    { title: "Synthesis Roundtable", body: "Multi-agent workflow reviewing collections to identify research gaps and key patterns." },
    { title: "Drafting Canvas", body: "Live drafting workspace for Solution Briefs and Protocol Outlines derived from discovery cards." },
    { title: "Thematic Mapping", body: "Visualizing relationships and semantic links between heterogeneous knowledge assets." },
    { title: "Citation-First Reasoning", body: "Deterministic guardrails: all AI claims must cite specific Source Cards in the notebook." }
  ];

  points.forEach((p, idx) => {
    slide.addText(p.title, {
      x: 0.5, y: 1.2 + (idx * 1.0), w: 3, h: 0.4,
      fontSize: 18, fontFace: "Arial",
      color: theme.accent, bold: true
    });
    slide.addText(p.body, {
      x: 0.5, y: 1.6 + (idx * 1.0), w: 8.5, h: 0.5,
      fontSize: 14, fontFace: "Arial",
      color: "FFFFFF"
    });
  });

  // Page Number
  slide.addShape(pres.shapes.OVAL, {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fill: { color: theme.secondary }
  });
  slide.addText("07", {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fontSize: 12, fontFace: "Arial",
    color: "FFFFFF", bold: true, align: "center", valign: "middle"
  });

  return slide;
}

if (require.main === module) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';
  const theme = {
    primary: "0F172A",
    secondary: "1E293B",
    accent: "22C55E",
    light: "94A3B8",
    bg: "020617"
  };
  createSlide(pres, theme);
  pres.writeFile({ fileName: "slide-07-preview.pptx" });
}

module.exports = { createSlide, slideConfig };
