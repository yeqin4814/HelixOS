const pptxgen = require("pptxgenjs");

const slideConfig = {
  type: 'divider',
  index: 3,
  title: '01. The Research Notebook',
  subtitle: 'The Intelligence Core of Helix OS'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  slide.background = { color: theme.primary };

  // Center Content
  slide.addText(slideConfig.title, {
    x: 0, y: 2.2, w: '100%', h: 0.8,
    fontSize: 48, fontFace: "Arial",
    color: theme.accent, bold: true, align: "center"
  });

  slide.addText(slideConfig.subtitle, {
    x: 0, y: 3.0, w: '100%', h: 0.5,
    fontSize: 24, fontFace: "Arial",
    color: "FFFFFF", align: "center"
  });

  // Page Number
  slide.addShape(pres.shapes.OVAL, {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fill: { color: theme.secondary }
  });
  slide.addText("03", {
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
  pres.writeFile({ fileName: "slide-03-preview.pptx" });
}

module.exports = { createSlide, slideConfig };
