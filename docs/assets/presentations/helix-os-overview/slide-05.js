const pptxgen = require("pptxgenjs");

const slideConfig = {
  type: 'content',
  index: 5,
  title: 'Discovery Engine: Intelligent Literature Oracle'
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

  // Left column: Features
  const features = [
    "Multi-Source Unified Search",
    "PICO-Guided Discovery",
    "Automated Metadata Extraction",
    "Semantic Relevance Scoring"
  ];

  features.forEach((f, idx) => {
    slide.addText(f, {
      x: 0.8, y: 1.5 + (idx * 0.8), w: 4, h: 0.4,
      fontSize: 18, fontFace: "Arial",
      color: "FFFFFF", bold: true
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.5, y: 1.65 + (idx * 0.8), w: 0.15, h: 0.15,
      fill: { color: theme.accent }
    });
  });

  // Right column: Visual representation of a "Source Card"
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 5.5, y: 1.2, w: 3.8, h: 3.5,
    fill: { color: theme.secondary },
    rectRadius: 0.1,
    line: { color: theme.accent, width: 1 }
  });
  
  slide.addText("Source Card: Clinical Efficacy of X", {
    x: 5.7, y: 1.4, w: 3.4, h: 0.4,
    fontSize: 14, fontFace: "Arial",
    color: theme.accent, bold: true
  });

  slide.addText("DOI: 10.1234/nature.2026\nP: T2DM Patients (n=5000)\nI: SGLT2i Combination\nC: Metformin Mono\nO: Cardiovascular Risk Reduction", {
    x: 5.7, y: 1.9, w: 3.4, h: 2.5,
    fontSize: 12, fontFace: "Arial",
    color: "FFFFFF"
  });

  // Page Number
  slide.addShape(pres.shapes.OVAL, {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fill: { color: theme.secondary }
  });
  slide.addText("05", {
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
  pres.writeFile({ fileName: "slide-05-preview.pptx" });
}

module.exports = { createSlide, slideConfig };
