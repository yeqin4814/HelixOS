// slide-06.js - Research Notebook
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Research Notebook - Evidence Generation", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Status badge
    slide.addShape(pres.ShapeType.rect, {
      x: 7, y: 0.25, w: 2.5, h: 0.35,
      fill: { color: "4CAF50" }
    });
    slide.addText("✓ Tested & Functional", {
      x: 7.1, y: 0.27, w: 2.3, h: 0.3,
      fontSize: 11, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Three tabs
    const tabs = [
      { title: "DISCOVER", y: 1.2, color: "FF6B6B" },
      { title: "REVIEW", y: 1.2, color: "4ECDC4" },
      { title: "SYNTHESIZE", y: 1.2, color: "FFB347" }
    ];
    
    let xPos = 0.5;
    tabs.forEach((tab, idx) => {
      slide.addShape(pres.ShapeType.rect, {
        x: xPos, y: tab.y, w: 3, h: 0.4,
        fill: { color: tab.color }
      });
      
      slide.addText(tab.title, {
        x: xPos, y: tab.y + 0.05, w: 3, h: 0.3,
        fontSize: 12, bold: true, color: "FFFFFF", align: "center", fontFace: "Arial"
      });
      
      xPos += 3.15;
    });
    
    // Features list
    const features = [
      "Multi-source Literature Search: PubMed, ClinicalTrials.gov, Cochrane",
      "Article Discovery: 1,382ms search response, 20+ results verified",
      "Rich Metadata: Title, journal, year, relevance scoring",
      "Multi-Notebook Support: Organize by protocol or research question",
      "Database Persistence: SQLite (helix.db verified working)",
      "Sub-2000ms Performance: External API integration optimized"
    ];
    
    let yPos = 2.0;
    features.forEach(feature => {
      slide.addText("• " + feature, {
        x: 0.7, y: yPos, w: 8.6, h: 0.35,
        fontSize: 11, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.45;
    });
  }
};
