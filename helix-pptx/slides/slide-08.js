// slide-08.js - 11 Platform Agents
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Hierarchical Multi-Agent Architecture", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Agent grid
    const agents = [
      "Evidence Agent", "Quality Agent", "Access Agent", "Policy Agent",
      "KPI Agent", "Search Agent", "Insights Agent", "Marketplace Agent",
      "Registry Agent", "Semantic Agent", "Team Orchestrator"
    ];
    
    const colors = [
      "FF6B6B", "4ECDC4", "95E1D3", "FFB347", "FFA07A",
      "C1666B", "48A9A6", "E4C1F9", "F4A261", "2A9D8F", "E76F51"
    ];
    
    let xPos = 0.3;
    let yPos = 1.2;
    let colCount = 0;
    
    agents.forEach((agent, idx) => {
      if (colCount === 5 && idx !== 10) {
        colCount = 0;
        xPos = 0.3;
        yPos += 1.1;
      }
      
      // Agent box
      slide.addShape(pres.ShapeType.rect, {
        x: xPos, y: yPos, w: 1.85, h: 0.9,
        fill: { color: colors[idx] }
      });
      
      slide.addText(agent, {
        x: xPos + 0.1, y: yPos + 0.2, w: 1.65, h: 0.5,
        fontSize: 10, bold: true, color: "FFFFFF", align: "center",
        fontFace: "Arial", wordWrap: true
      });
      
      xPos += 1.95;
      colCount++;
    });
    
    // Bottom explanation
    slide.addText("50+ Specialized Sub-Agents operating within Enterprise Agentic Semantic Layer (EASL)", {
      x: 0.5, y: 4.5, w: 9, h: 0.35,
      fontSize: 12, bold: true, color: theme.secondary, align: "center", fontFace: "Arial"
    });
    
    slide.addText("Global middleware | Consistent telemetry | Cross-agent knowledge sharing", {
      x: 0.5, y: 4.95, w: 9, h: 0.35,
      fontSize: 11, color: theme.accent, align: "center", fontFace: "Arial"
    });
  }
};
