// slide-17.js - Summary & Next Steps
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Summary & Next Steps", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // What we've achieved
    slide.addText("What We've Achieved:", {
      x: 0.5, y: 1.1, w: 9, h: 0.3,
      fontSize: 14, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const achievements = [
      "Complete Research Notebook feature implementation & testing",
      "11-agent hierarchical system architecture",
      "6 persona-specific experience modes",
      "Enterprise-grade security & compliance ready",
      "Comprehensive architecture & test documentation"
    ];
    
    let yPos = 1.55;
    achievements.forEach(ach => {
      slide.addText("✓ " + ach, {
        x: 0.7, y: yPos, w: 8.5, h: 0.3,
        fontSize: 11, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.42;
    });
    
    // Next steps
    slide.addText("Next Steps:", {
      x: 0.5, y: 3.3, w: 9, h: 0.3,
      fontSize: 14, bold: true, color: "FF6B6B", fontFace: "Arial"
    });
    
    const nextSteps = [
      "Fix import chain & re-enable ResearchCommandPalette",
      "Deploy to production (Vercel)",
      "Scale Quality Center to 10,000+ tables",
      "Implement remaining agent sub-agents"
    ];
    
    yPos = 3.75;
    nextSteps.forEach(step => {
      slide.addText("→ " + step, {
        x: 0.7, y: yPos, w: 8.5, h: 0.3,
        fontSize: 11, color: "FF6B6B", fontFace: "Arial"
      });
      yPos += 0.38;
    });
  }
};
