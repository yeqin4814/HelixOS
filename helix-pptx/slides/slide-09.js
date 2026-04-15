// slide-09.js - User Personas
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("6 User Personas & Experience Modes", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Personas in 2x3 grid
    const personas = [
      { icon: "👔", title: "Management", mode: "Operations Mode", tools: "KPI, Risk, Scorecard" },
      { icon: "⚙️", title: "Operations", mode: "Triage Mode", tools: "Quality, Lineage RCA" },
      { icon: "🔍", title: "Business User", mode: "Discovery Mode", tools: "Marketplace, Access" },
      { icon: "📊", title: "Analyst", mode: "Insights Mode", tools: "Analytics, Simulators" },
      { icon: "🧪", title: "Scientist", mode: "Research Mode", tools: "Research Notebook" },
      { icon: "📋", title: "Compliance", mode: "Audit Mode", tools: "Policies, Audit Logs" }
    ];
    
    let idx = 0;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const persona = personas[idx];
        const xBase = 0.3 + (col * 3.2);
        const yBase = 1.2 + (row * 1.8);
        
        // Card background
        slide.addShape(pres.ShapeType.rect, {
          x: xBase, y: yBase, w: 3, h: 1.6,
          fill: { color: theme.light }, line: { color: theme.secondary, width: 1 }
        });
        
        // Icon
        slide.addText(persona.icon, {
          x: xBase, y: yBase + 0.15, w: 3, h: 0.35,
          fontSize: 32, align: "center", fontFace: "Arial"
        });
        
        // Title
        slide.addText(persona.title, {
          x: xBase + 0.2, y: yBase + 0.53, w: 2.6, h: 0.25,
          fontSize: 12, bold: true, color: theme.primary, fontFace: "Arial"
        });
        
        // Mode
        slide.addText(persona.mode, {
          x: xBase + 0.2, y: yBase + 0.78, w: 2.6, h: 0.2,
          fontSize: 9, color: theme.secondary, fontFace: "Arial"
        });
        
        // Tools
        slide.addText(persona.tools, {
          x: xBase + 0.2, y: yBase + 1.0, w: 2.6, h: 0.45,
          fontSize: 9, color: theme.accent, fontFace: "Arial"
        });
        
        idx++;
      }
    }
  }
};
