// slide-01.js - Cover Slide
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Background
    slide.background = { color: theme.primary };
    
    // Main title
    slide.addText("HELIX OS", {
      x: 0.5,
      y: 1.8,
      w: 9,
      h: 1,
      fontSize: 72,
      bold: true,
      color: "FFFFFF",
      fontFace: "Arial"
    });
    
    // Subtitle
    slide.addText("Unified CDO Operating System", {
      x: 0.5,
      y: 2.9,
      w: 9,
      h: 0.6,
      fontSize: 32,
      color: theme.light,
      fontFace: "Arial"
    });
    
    // Tagline
    slide.addText("AI-Powered Governance for Pharmaceutical Data Leaders", {
      x: 0.5,
      y: 3.7,
      w: 9,
      h: 0.4,
      fontSize: 18,
      color: "CCCCCC",
      fontFace: "Arial"
    });
    
    // Bottom badge
    slide.addText("v1.0 • April 2026", {
      x: 9.1,
      y: 5.1,
      w: 0.8,
      h: 0.35,
      fontSize: 11,
      color: theme.accent,
      align: "right",
      fontFace: "Arial"
    });
  }
};
