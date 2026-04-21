const pptxgen = require("pptxgenjs");

// slide-05.js - Resilience Slide
const slideConfig = {
  type: 'resilience',
  index: 5,
  title: 'Enterprise Resilience & Compliance',
  img: 'slides/imgs/helix_os_resilience_shield_1775140553091.png'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  slide.background = { color: theme.bg };

  slide.addText(slideConfig.title, {
    x: 0.5, y: 0.5, w: 9, h: 1.0,
    fontSize: 42, fontFace: "Helvetica Neue",
    color: theme.accent, bold: true, align: "left"
  });

  slide.addImage({ 
    path: slideConfig.img, 
    x: 1, y: 1.5, w: 8, h: 4.5,
    sizing: { type: 'contain' }
  });

  // Page number pill
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 9.1, y: 5.15, w: 0.6, h: 0.35,
    fill: { color: theme.accent }, rectRadius: 0.15
  });
  slide.addText(String(slideConfig.index), {
    x: 9.1, y: 5.15, w: 0.6, h: 0.35,
    fontSize: 11, fontFace: "Arial", color: "000000", bold: true,
    align: "center", valign: "middle"
  });

  return slide;
}

module.exports = { createSlide, slideConfig };
