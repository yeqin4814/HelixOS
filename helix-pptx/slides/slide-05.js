// slide-05.js - Core Features (Part 1)
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Core Features Overview", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Two-column layout
    const features = [
      {
        col: 0,
        items: [
          { emoji: "🎯", title: "Command Center", desc: "Executive KPI Overview" },
          { emoji: "📊", title: "Quality Center", desc: "Automated Data QM" },
          { emoji: "📋", title: "Policy Center", desc: "Governance Library" },
          { emoji: "🔐", title: "Access Control", desc: "JIT Permissions" }
        ]
      },
      {
        col: 1,
        items: [
          { emoji: "📚", title: "Research Notebook", desc: "Multi-source Evidence" },
          { emoji: "🛒", title: "Marketplace", desc: "Asset Discovery" },
          { emoji: "📈", title: "BI & Metrics", desc: "KPI Tracking" },
          { emoji: "🤖", title: "Agent Registry", desc: "Orchestration" }
        ]
      }
    ];
    
    features.forEach(column => {
      let xBase = 0.3 + (column.col * 5);
      let yPos = 1.2;
      
      column.items.forEach(item => {
        slide.addText(item.emoji + " " + item.title, {
          x: xBase, y: yPos, w: 4.5, h: 0.3,
          fontSize: 13, bold: true, color: theme.primary, fontFace: "Arial"
        });
        
        slide.addText(item.desc, {
          x: xBase + 0.3, y: yPos + 0.32, w: 4, h: 0.25,
          fontSize: 11, color: theme.secondary, fontFace: "Arial"
        });
        
        yPos += 0.85;
      });
    });
  }
};
