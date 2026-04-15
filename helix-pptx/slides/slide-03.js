// slide-03.js - Executive Summary
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Executive Summary", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Main content
    const boxHeight = 0.9;
    const boxes = [
      { title: "Signal-First", desc: "High-density executive dashboards" },
      { title: "Governance as Strategy", desc: "AI Readiness Foundation" },
      { title: "11 Agents + 50+ Sub-Agents", desc: "Hierarchical orchestration" }
    ];
    
    let xPos = 0.4;
    boxes.forEach(box => {
      // Box background
      slide.addShape(pres.ShapeType.roundRect, {
        x: xPos, y: 1.2, w: 2.9, h: boxHeight,
        fill: { color: theme.light }, line: { color: theme.secondary, width: 1 }
      });
      
      slide.addText(box.title, {
        x: xPos + 0.2, y: 1.35, w: 2.5, h: 0.35,
        fontSize: 14, bold: true, color: theme.primary, fontFace: "Arial"
      });
      
      slide.addText(box.desc, {
        x: xPos + 0.2, y: 1.73, w: 2.5, h: 0.3,
        fontSize: 11, color: theme.secondary, fontFace: "Arial"
      });
      
      xPos += 3.2;
    });
    
    // Key differentiators
    slide.addText("Key Differentiators:", {
      x: 0.5, y: 2.4, w: 9, h: 0.35,
      fontSize: 18, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const points = [
      "Real-Time Data Quality: ML-based anomaly detection",
      "Enterprise RBAC: 6 personas with role-based access",
      "Automated Governance: Policy enforcement at scale",
      "Research-Grade Evidence: Multi-source literature integration"
    ];
    
    let yPos = 2.9;
    points.forEach(point => {
      slide.addText("• " + point, {
        x: 0.7, y: yPos, w: 8.8, h: 0.35,
        fontSize: 12, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.5;
    });
  }
};
