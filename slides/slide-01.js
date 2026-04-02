const pptxgen = require("pptxgenjs");

// slide-01.js - Cover Slide
const slideConfig = {
  type: 'cover',
  index: 1,
  title: 'Helix OS',
  subtitle: 'The Enterprise Agentic Semantic Layer (REDUCTION)',
  img: 'slides/imgs/helix_os_title_slide_background_1775140396024.png'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  
  // Background Image
  slide.addImage({ 
    path: slideConfig.img, 
    x: 0, y: 0, w: '100%', h: '100%' 
  });

  // Semi-transparent overlay for readability
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: '100%', h: '100%',
    fill: { color: theme.primary, transparency: 60 }
  });

  // Title
  slide.addText(slideConfig.title, {
    x: 1, y: 2.0, w: 8, h: 1.0,
    fontSize: 54, fontFace: "Helvetica Neue",
    color: theme.accent, bold: true, align: "left"
  });

  // Subtitle
  slide.addText(slideConfig.subtitle, {
    x: 1, y: 3.1, w: 8, h: 0.8,
    fontSize: 24, fontFace: "Helvetica Neue",
    color: theme.light, italic: true, align: "left"
  });

  return slide;
}

if (require.main === module) {
  const pres = new pptxgen();
  const theme = { primary: "0A0A0A", secondary: "1A1A1A", accent: "00F0FF", light: "E0E0E0", bg: "050505" };
  createSlide(pres, theme);
  pres.writeFile({ fileName: "slide-01-preview.pptx" });
}

module.exports = { createSlide, slideConfig };
