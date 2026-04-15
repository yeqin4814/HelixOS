// slide-18.js - Closing Slide
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Background with gradient effect
    slide.background = { color: theme.primary };
    
    // Large tagline
    slide.addText("The Operating System for", {
      x: 0.5,
      y: 1.5,
      w: 9,
      h: 0.5,
      fontSize: 32,
      color: theme.light,
      align: "center",
      fontFace: "Arial"
    });
    
    slide.addText("Data-Driven Governance", {
      x: 0.5,
      y: 2.2,
      w: 9,
      h: 0.8,
      fontSize: 56,
      bold: true,
      color: "FFFFFF",
      align: "center",
      fontFace: "Arial"
    });
    
    // Contact / Resources
    slide.addText("Learn more: HELIX_OS_OVERVIEW.md", {
      x: 0.5,
      y: 3.6,
      w: 9,
      h: 0.3,
      fontSize: 12,
      color: theme.light,
      align: "center",
      fontFace: "Arial"
    });
    
    slide.addText("Architecture Diagrams: HELIX_OS_ARCHITECTURE.html", {
      x: 0.5,
      y: 4.0,
      w: 9,
      h: 0.3,
      fontSize: 12,
      color: theme.light,
      align: "center",
      fontFace: "Arial"
    });
    
    // Version and date
    slide.addText("v1.0 • April 2026", {
      x: 0.5,
      y: 4.8,
      w: 9,
      h: 0.3,
      fontSize: 11,
      color: theme.accent,
      align: "center",
      fontFace: "Arial"
    });
  }
};
