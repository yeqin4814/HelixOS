// slide-15.js - Testing & Validation
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Testing & Validation Results", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Completed tests
    slide.addText("✅ Manual Testing Completed:", {
      x: 0.5, y: 1.1, w: 9, h: 0.3,
      fontSize: 14, bold: true, color: "4CAF50", fontFace: "Arial"
    });
    
    const tests = [
      "Page loads & all tabs render correctly",
      "Multi-source search functional (20+ PubMed results)",
      "Database persistence confirmed (SQLite verified)",
      "Server actions executing (15+ POST requests, all 200 OK)",
      "Tab navigation smooth with animations",
      "Session authentication working"
    ];
    
    let yPos = 1.55;
    tests.forEach(test => {
      slide.addText("✓ " + test, {
        x: 0.7, y: yPos, w: 8.5, h: 0.3,
        fontSize: 11, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.38;
    });
    
    // Test artifacts
    slide.addText("📊 Test Artifacts Generated:", {
      x: 0.5, y: 3.8, w: 9, h: 0.3,
      fontSize: 14, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const artifacts = [
      "RESEARCH_NOTEBOOK_TEST_REPORT.md (5000+ words)",
      "HELIX_OS_ARCHITECTURE.html (Interactive diagram)",
      "research-notebook-architecture.html (Feature diagram)"
    ];
    
    yPos = 4.25;
    artifacts.forEach(artifact => {
      slide.addText("📁 " + artifact, {
        x: 0.7, y: yPos, w: 8.5, h: 0.25,
        fontSize: 11, color: theme.accent, fontFace: "Arial"
      });
      yPos += 0.32;
    });
  }
};
