const pptxgen = require("pptxgenjs");

const slideConfig = {
  type: 'content',
  index: 4,
  title: 'Research Notebook: The Scientific Intelligence Core'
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

  // Main points
  const points = [
    { title: "Discovery Lab", body: "A standalone module for scientific discovery, unifying protocol design and study planning." },
    { title: "Knowledge Asset Hub", body: "Centralizes literature search (PubMed, ArXiv) and general web discovery into a single API." },
    { title: "Agentic Synthesis", body: "Leverages the Open Notebook MCP for persistent vector memory and multi-agent synthesis roundtables." },
    { title: "Frictionless Workflow", body: "Bridges the gap between raw literature and the Evidence Center / Protocol Engine." }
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
  slide.addText("04", {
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
  pres.writeFile({ fileName: "slide-04-preview.pptx" });
}

module.exports = { createSlide, slideConfig };
