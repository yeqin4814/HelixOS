// slide-10.js - Tech Stack
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Technology Stack", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Tech categories
    const categories = [
      {
        title: "Frontend",
        items: ["React 19", "TypeScript", "Tailwind CSS", "Framer Motion"],
        color: "FF6B6B"
      },
      {
        title: "Backend",
        items: ["Next.js 15", "Better Auth", "Mastra Framework", "Ollama LLM"],
        color: "4ECDC4"
      },
      {
        title: "Data",
        items: ["SQLite (Dev)", "Turso (Cloud)", "OMOP CDM", "Drizzle ORM"],
        color: "FFB347"
      },
      {
        title: "Integrations",
        items: ["PubMed", "ClinicalTrials.gov", "Snowflake", "Azure AD"],
        color: "FFA07A"
      }
    ];
    
    let xPos = 0.3;
    categories.forEach(cat => {
      // Category header
      slide.addShape(pres.ShapeType.rect, {
        x: xPos, y: 1.1, w: 2.3, h: 0.4,
        fill: { color: cat.color }
      });
      
      slide.addText(cat.title, {
        x: xPos, y: 1.12, w: 2.3, h: 0.36,
        fontSize: 13, bold: true, color: "FFFFFF", align: "center", fontFace: "Arial"
      });
      
      // Items
      let yPos = 1.6;
      cat.items.forEach(item => {
        slide.addText("• " + item, {
          x: xPos + 0.15, y: yPos, w: 2, h: 0.25,
          fontSize: 10, color: theme.secondary, fontFace: "Arial"
        });
        yPos += 0.35;
      });
      
      xPos += 2.43;
    });
    
    // Performance metrics
    slide.addText("Performance Characteristics", {
      x: 0.5, y: 4.5, w: 9, h: 0.3,
      fontSize: 16, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const metrics = [
      "Page Load: 100-150ms | Tab Navigation: <100ms | DB Query: <50ms",
      "Search (External APIs): 1,382ms | Component Render: <100ms"
    ];
    
    let yPos = 4.9;
    metrics.forEach(metric => {
      slide.addText("✓ " + metric, {
        x: 0.7, y: yPos, w: 8.5, h: 0.3,
        fontSize: 10, color: theme.accent, fontFace: "Arial"
      });
      yPos += 0.35;
    });
  }
};
