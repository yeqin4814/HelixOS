const pptxgen = require("pptxgenjs");

// slide-02.js - Vision Slide
const slideConfig = {
  type: 'vision',
  index: 2,
  title: 'Vision: Signal over Noise',
  subtitle: 'Decoupling reasoning from raw data.',
  img: 'slides/imgs/helix_os_vision_signal_over_noise_1775140487955.png'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  
  // Layout components
  slide.addImage({ 
    path: slideConfig.img, 
    x: 10, y: 0, w: 10, h: '100%',
    sizing: { type: 'contain' }
  });

  // Vertical Divider Accent
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: '100%', h: '100%',
    fill: { color: theme.bg }
  });
  
  slide.addText(slideConfig.title, {
    x: 0.5, y: 0.5, w: 9, h: 1.0,
    fontSize: 42, fontFace: "Helvetica Neue",
    color: theme.accent, bold: true, align: "left"
  });

  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 1.5, w: 4, h: 0.05,
    fill: { color: theme.accent }
  });

  slide.addText(slideConfig.subtitle, {
    x: 0.5, y: 1.8, w: 8, h: 0.8,
    fontSize: 22, fontFace: "Helvetica Neue",
    color: theme.light, align: "left"
  });

  // Content Bullet Points
  slide.addText([
    { text: "• High-fidelity executive signals", options: { bullet: true, color: theme.light, fontSize: 18 } },
    { text: "• Decentralized EASL semantic layer", options: { bullet: true, color: theme.light, fontSize: 18 } },
    { text: "• Composable AI pipelines", options: { bullet: true, color: theme.light, fontSize: 18 } }
  ], {
    x: 0.5, y: 3.0, w: 8, h: 2.0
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
