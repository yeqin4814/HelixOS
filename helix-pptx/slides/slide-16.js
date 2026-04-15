// slide-16.js - Key Metrics
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Key Performance Indicators", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Metrics grid (2x2)
    const metrics = [
      { metric: "Page Load Time", value: "100-150ms", target: "<200ms", icon: "⚡" },
      { metric: "Tab Navigation", value: "<100ms", target: "<150ms", icon: "📊" },
      { metric: "Search Response", value: "1,382ms", target: "<2,000ms", icon: "🔍" },
      { metric: "Database Query", value: "<50ms", target: "<100ms", icon: "💾" }
    ];
    
    let col = 0, row = 0;
    metrics.forEach(m => {
      const xBase = 0.4 + (col * 4.8);
      const yBase = 1.3 + (row * 1.8);
      
      // Card
      slide.addShape(pres.ShapeType.rect, {
        x: xBase, y: yBase, w: 4.5, h: 1.5,
        fill: { color: theme.light }, line: { color: theme.secondary, width: 1 }
      });
      
      // Icon & Title
      slide.addText(m.icon, {
        x: xBase, y: yBase + 0.15, w: 4.5, h: 0.3,
        fontSize: 28, align: "center", fontFace: "Arial"
      });
      
      slide.addText(m.metric, {
        x: xBase + 0.2, y: yBase + 0.52, w: 4.1, h: 0.25,
        fontSize: 12, bold: true, color: theme.primary, fontFace: "Arial"
      });
      
      // Value
      slide.addText(m.value, {
        x: xBase + 0.2, y: yBase + 0.82, w: 4.1, h: 0.3,
        fontSize: 16, bold: true, color: theme.accent, fontFace: "Arial"
      });
      
      // Target
      slide.addText("Target: " + m.target, {
        x: xBase + 0.2, y: yBase + 1.15, w: 4.1, h: 0.2,
        fontSize: 9, color: theme.secondary, fontFace: "Arial"
      });
      
      col++;
      if (col > 1) {
        col = 0;
        row++;
      }
    });
  }
};
