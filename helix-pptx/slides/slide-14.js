// slide-14.js - Security & Compliance
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Security & Compliance", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Two columns
    slide.addText("Enterprise Security", {
      x: 0.5, y: 1.1, w: 4.5, h: 0.3,
      fontSize: 14, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const security = [
      "Role-Based Access Control (RBAC)",
      "6 Persona-Specific Permission Profiles",
      "Immutable Audit Logging",
      "Dynamic Column/Row-Level Masking",
      "Differential Privacy Integration",
      "End-to-End Encryption"
    ];
    
    let yPos = 1.55;
    security.forEach(item => {
      slide.addText("🔒 " + item, {
        x: 0.7, y: yPos, w: 4, h: 0.3,
        fontSize: 11, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.4;
    });
    
    // Right column
    slide.addText("Regulatory Compliance", {
      x: 5.2, y: 1.1, w: 4.5, h: 0.3,
      fontSize: 14, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    const compliance = [
      "SOX (Sarbanes-Oxley)",
      "HIPAA (Healthcare Privacy)",
      "GDPR (EU Data Protection)",
      "FDA 21 CFR Part 11",
      "VPC Deployment Ready",
      "Zero-Trust Architecture"
    ];
    
    yPos = 1.55;
    compliance.forEach(item => {
      slide.addText("✓ " + item, {
        x: 5.4, y: yPos, w: 4, h: 0.3,
        fontSize: 11, color: theme.secondary, fontFace: "Arial"
      });
      yPos += 0.4;
    });
    
    // Bottom note
    slide.addText("All data processing in customer VPC | Read-only database credentials | No data egress", {
      x: 0.5, y: 4.8, w: 9, h: 0.4,
      fontSize: 11, bold: true, color: theme.accent, align: "center", fontFace: "Arial"
    });
  }
};
