// slide-07.js - Quality Center
const pptxgen = require("pptxgenjs");

module.exports = {
  createSlide: function(pres, theme) {
    let slide = pres.addSlide();
    
    // Header
    slide.addShape(pres.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.8,
      fill: { color: theme.primary }
    });
    
    slide.addText("Quality Center - Data Quality Management", {
      x: 0.5, y: 0.15, w: 9, h: 0.5,
      fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial"
    });
    
    // Title
    slide.addText("5 Specialized Sub-Agents:", {
      x: 0.5, y: 1.1, w: 9, h: 0.3,
      fontSize: 16, bold: true, color: theme.primary, fontFace: "Arial"
    });
    
    // Agent cards
    const agents = [
      {
        x: 0.3,
        title: "Watchman",
        desc: "Freshness monitoring, volume anomalies, schema changes"
      },
      {
        x: 2.5,
        title: "Auditor",
        desc: "Rules engine, metric tracking, dynamic thresholding"
      },
      {
        x: 4.7,
        title: "Investigator",
        desc: "ML anomaly detection (XGBoost), chaos engineering"
      },
      {
        x: 6.9,
        title: "Diagnostician",
        desc: "SHAP explainability, segment analysis, RCA"
      },
      {
        x: 9.1,
        title: "Governor",
        desc: "Alert routing, triage workflows, scorecards"
      }
    ];
    
    agents.forEach(agent => {
      slide.addShape(pres.ShapeType.rect, {
        x: agent.x, y: 1.5, w: 1.95, h: 1.5,
        fill: { color: theme.light }, line: { color: theme.secondary, width: 1 }
      });
      
      slide.addText(agent.title, {
        x: agent.x + 0.1, y: 1.62, w: 1.75, h: 0.3,
        fontSize: 12, bold: true, color: theme.primary, fontFace: "Arial"
      });
      
      slide.addText(agent.desc, {
        x: agent.x + 0.1, y: 2.0, w: 1.75, h: 0.8,
        fontSize: 8, color: theme.secondary, fontFace: "Arial"
      });
    });
    
    // Bottom highlights
    slide.addText("10,000+ Table Scalability | <1 Hour ML Checks | VPC Deployment", {
      x: 0.5, y: 3.4, w: 9, h: 0.3,
      fontSize: 12, bold: true, color: theme.accent, align: "center", fontFace: "Arial"
    });
    
    // Native connectors
    slide.addText("Native Connectors: Snowflake, BigQuery, Databricks, Redshift", {
      x: 0.5, y: 3.8, w: 9, h: 0.3,
      fontSize: 11, color: theme.secondary, align: "center", fontFace: "Arial"
    });
  }
};
