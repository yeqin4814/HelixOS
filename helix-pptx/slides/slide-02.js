// slide-02.js - Table of Contents
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header bar
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Table of Contents", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Content items
    const items = [
      "Executive Summary & Problem Statement",
      "Platform Vision & Architecture",
      "Core Features & Modules",
      "Hierarchical Multi-Agent System",
      "User Personas & Experience Modes",
      "Technical Stack & Getting Started"
    ];
    
    let yPos = 1.3;
    items.forEach((item, idx) => {
      slide.addText(`${idx + 1}. ${item}`, {
        x: 0.8, y: yPos, w: 8.5, h: 0.45,
        fontSize: 16, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.65;
    });
  }
};
