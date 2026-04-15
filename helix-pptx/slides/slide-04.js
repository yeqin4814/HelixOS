// slide-04.js - 5-Layer Architecture
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("5-Layer Architecture", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Architecture layers
    const layers = [
      { y: 1.1, color: "FF6B6B", label: "Presentation", desc: "React 19 + TypeScript + Tailwind" },
      { y: 1.8, color: "4ECDC4", label: "API/Server", desc: "Next.js 15 + Better Auth" },
      { y: 2.5, color: "95E1D3", label: "Orchestration", desc: "Mastra + 11 Agents + 50+ Sub-Agents" },
      { y: 3.2, color: "FFB347", label: "Data Layer", desc: "SQLite + Turso + OMOP CDM" },
      { y: 3.9, color: "FFA07A", label: "Integrations", desc: "PubMed | ClinicalTrials | Snowflake | Azure AD" }
    ];
    
    layers.forEach(layer => {
      // Layer box
      slide.addShape(pres.ShapeType.rect, {
        x: 0.5, y: layer.y, w: 9, h: 0.55,
        fill: { color: layer.color }, line: { color: theme.secondary, width: 1 }
      });
      
      slide.addText(layer.label, {
        x: 0.7, y: layer.y + 0.08, w: 2, h: 0.35,
        fontSize: 14, bold: true, color: "FFFFFF", fontFace: "Arial"
      });
      
      slide.addText(layer.desc, {
        x: 2.8, y: layer.y + 0.08, w: 6.5, h: 0.35,
        fontSize: 12, color: "FFFFFF", fontFace: "Arial"
      });
    });
  }
};
