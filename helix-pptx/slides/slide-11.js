// slide-11.js - Access Control & Marketplace
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Access Control & Data Marketplace", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Left column - Access Control
    slide.addShape(pres.ShapeType.rect, {
      x: 0.3, y: 1.1, w: 4.5, h: 0.35,
      fill: { color: "FF6B6B" }
    });
    
    slide.addText("Access Control", {
      x: 0.3, y: 1.1, w: 4.5, h: 0.35,
      fontSize: 14, bold: true, color: "FFFFFF", align: "center", fontFace: "Arial"
    });
    
    const accessFeatures = [
      "Just-in-Time Access with auto-expiration",
      "Intelligent Risk-Based Auto-Approval",
      "Platform Sync (Snowflake, Databricks, Azure AD)",
      "Periodic Access Certification",
      "Separation of Duties Detection",
      "SOX, HIPAA, GDPR Compliance Reporting"
    ];
    
    let yPos = 1.6;
    accessFeatures.forEach(feature => {
      slide.addText("• " + feature, {
        x: 0.45, y: yPos, w: 4.2, h: 0.3,
        fontSize: 10, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.42;
    });
    
    // Right column - Marketplace
    slide.addShape(pres.ShapeType.rect, {
      x: 5.2, y: 1.1, w: 4.5, h: 0.35,
      fill: { color: "4ECDC4" }
    });
    
    slide.addText("Data Marketplace", {
      x: 5.2, y: 1.1, w: 4.5, h: 0.35,
      fontSize: 14, bold: true, color: "FFFFFF", align: "center", fontFace: "Arial"
    });
    
    const marketFeatures = [
      "Faceted Search & Smart Recommendations",
      "Live Data Scratchpad for Utility Preview",
      "Dynamic Visualizations (Decision-Grade Charts)",
      "Protective Masking & Differential Privacy",
      "Cross-Catalog Federation",
      "Duplicate Detection & Asset Lifecycle"
    ];
    
    yPos = 1.6;
    marketFeatures.forEach(feature => {
      slide.addText("• " + feature, {
        x: 5.35, y: yPos, w: 4.2, h: 0.3,
        fontSize: 10, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.42;
    });
  }
};
