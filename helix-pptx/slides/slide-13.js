// slide-13.js - Q2 2026 Roadmap
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Q2 2026 Roadmap", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Roadmap items
    const items = [
      { status: "✓", label: "Research Notebook (Core)", color: "4CAF50" },
      { status: "🔄", label: "Fix Import Chain & Re-enable Components", color: "FFC107" },
      { status: "📋", label: "Full UI Test Suite (Jest + Playwright)", color: "FFC107" },
      { status: "🚀", label: "Performance Optimization (Pagination, Caching)", color: "FFC107" },
      { status: "🎨", label: "Additional Visualizations (Diagrams, Graphs)", color: "FFC107" },
      { status: "🔐", label: "Complete Orchestrator Implementation", color: "FFC107" }
    ];
    
    let yPos = 1.3;
    items.forEach(item => {
      // Status dot
      slide.addShape(pres.ShapeType.oval, {
        x: 0.5, y: yPos + 0.08, w: 0.2, h: 0.2,
        fill: { color: item.color }
      });
      
      // Label
      slide.addText(item.status + " " + item.label, {
        x: 0.85, y: yPos, w: 8.5, h: 0.35,
        fontSize: 13, bold: true, color: theme.secondary, fontFace: "Arial"
      });
      
      yPos += 0.55;
    });
  }
};
