const pptxgen = require("pptxgenjs");

// slide-03.js - Capabilities Slide
const slideConfig = {
  type: 'capabilities',
  index: 3,
  title: 'Core Evidence Capabilities',
  img: 'slides/imgs/helix_os_capabilities_matrix_1775140508242.png'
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
    x: 0.5, y: 1.5, w: 9, h: 3.5,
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
