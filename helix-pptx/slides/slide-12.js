// slide-12.js - Getting Started
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Getting Started (Development)", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Prerequisites
    slide.addText("Prerequisites:", {
      x: 0.5, y: 1.1, w: 9, h: 0.3,
      fontSize: 14, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const prereqs = ["Node.js 18+", "npm/yarn/pnpm/bun", "SQLite or Turso", "Ollama (Local LLM)"];
    let yPos = 1.5;
    prereqs.forEach(prereq => {
      slide.addText("✓ " + prereq, {
        x: 0.7, y: yPos, w: 8, h: 0.25,
        fontSize: 11, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.35;
    });
    
    // Quick start
    slide.addText("Quick Start:", {
      x: 0.5, y: 2.8, w: 9, h: 0.3,
      fontSize: 14, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const commands = [
      "git clone https://github.com/your-org/helix-os.git",
      "npm install && cp .env.example .env.local",
      "npm run dev  →  http://localhost:3000",
      "Default User: Research Scientist (demo role)"
    ];
    
    yPos = 3.2;
    commands.forEach(cmd => {
      slide.addText("→ " + cmd, {
        x: 0.7, y: yPos, w: 8.5, h: 0.25,
        fontSize: 10, color: theme.secondary, fontFace: "Arial", italic: true
      });
      yPos += 0.33;
    });
  }
};
