// slide-02.js — Content: Four Pillars of Helix OS
const pptxgen = require("pptxgenjs");

const slideConfig = {
  type: 'content',
  index: 2,
  title: 'Platform Capabilities'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  slide.background = { color: "FFFFFF" };

  // === Top accent bar ===
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 10, h: 0.04,
    fill: { color: theme.secondary }
  });

  // === Slide title ===
  slide.addText("Platform Capabilities at a Glance", {
    x: 0.5, y: 0.2, w: 7, h: 0.55,
    fontSize: 24, fontFace: "Georgia",
    color: theme.primary, bold: true,
    align: "left", valign: "middle",
    margin: 0
  });

  // === Subtitle ===
  slide.addText("Functioning MVPs across all layers — modular, auditable, enterprise-ready", {
    x: 0.5, y: 0.72, w: 8, h: 0.3,
    fontSize: 12, fontFace: "Calibri",
    color: "525252", bold: false, italic: true,
    align: "left", valign: "middle",
    margin: 0
  });

  // === Thin divider under subtitle ===
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 1.08, w: 9, h: 0.015,
    fill: { color: "E2E8F0" }
  });

  // === FOUR PILLAR CARDS ===
  // Layout: 2 columns x 2 rows
  const colW = 4.3;
  const rowH = 1.95;
  const startX = 0.5;
  const startY = 1.25;
  const gapX = 0.4;
  const gapY = 0.25;

  const pillars = [
    {
      icon: "⚡",
      title: "AI Orchestration & Trust",
      subtitle: "The Decision Intelligence layer",
      color: "0077b6",
      items: [
        { bold: "Model Registry", text: " — LLM lifecycle, eval & domain selection" },
        { bold: "Agent Marketplace", text: " — Scouts & Agents by domain" },
        { bold: "Compliance (ACIM)", text: " — FDA 21 CFR Part 11, crypto-signed audits" }
      ]
    },
    {
      icon: "🏛",
      title: "Operations & Enterprise",
      subtitle: "Control plane for the organization",
      color: "00b4d8",
      items: [
        { bold: "Command Center", text: " — Mission triage & system health" },
        { bold: "Lineage Tracking", text: " — Source-to-insight provenance" },
        { bold: "Governance", text: " — Data access & AI usage guardrails" }
      ]
    },
    {
      icon: "🔬",
      title: "Collaborative Research",
      subtitle: "Where humans meet machine intelligence",
      color: "0077b6",
      items: [
        { bold: "Research Notebook", text: " — Document ingestion & synthesis" },
        { bold: "Evidence Center", text: " — Verified findings repository" },
        { bold: "Dossier Engine", text: " — Automated submission authoring" }
      ]
    },
    {
      icon: "🗄",
      title: "Data Infrastructure",
      subtitle: "Mature accelerators for real-world data",
      color: "00b4d8",
      items: [
        { bold: "OMOP Conversion", text: " — RWE to common data models" },
        { bold: "Canvas", text: " — Visual pathway mapping (experimental)" },
        { bold: "Partnership Intel", text: " — Alliance & data partner mgmt" }
      ]
    }
  ];

  pillars.forEach((pillar, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = startX + col * (colW + gapX);
    const cy = startY + row * (rowH + gapY);

    // Card background
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: cx, y: cy, w: colW, h: rowH,
      fill: { color: "F8FAFC" },
      rectRadius: 0.1,
      line: { color: "E2E8F0", width: 0.75 }
    });

    // Left accent bar
    slide.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy + 0.12, w: 0.06, h: rowH - 0.24,
      fill: { color: pillar.color }
    });

    // Icon circle
    slide.addShape(pres.shapes.OVAL, {
      x: cx + 0.2, y: cy + 0.15, w: 0.45, h: 0.45,
      fill: { color: pillar.color, transparency: 85 }
    });
    slide.addText(pillar.icon, {
      x: cx + 0.2, y: cy + 0.15, w: 0.45, h: 0.45,
      fontSize: 16, align: "center", valign: "middle",
      margin: 0
    });

    // Pillar title
    slide.addText(pillar.title, {
      x: cx + 0.75, y: cy + 0.12, w: colW - 1.0, h: 0.32,
      fontSize: 14, fontFace: "Georgia",
      color: theme.primary, bold: true,
      align: "left", valign: "middle",
      margin: 0
    });

    // Pillar subtitle
    slide.addText(pillar.subtitle, {
      x: cx + 0.75, y: cy + 0.42, w: colW - 1.0, h: 0.22,
      fontSize: 9, fontFace: "Calibri",
      color: "737373", bold: false, italic: true,
      align: "left", valign: "middle",
      margin: 0
    });

    // Divider inside card
    slide.addShape(pres.shapes.RECTANGLE, {
      x: cx + 0.25, y: cy + 0.68, w: colW - 0.5, h: 0.01,
      fill: { color: "E2E8F0" }
    });

    // Bullet items
    const bulletTexts = pillar.items.map((item, idx) => {
      const parts = [
        { text: "●  ", options: { fontSize: 7, color: pillar.color } },
        { text: item.bold, options: { fontSize: 10, fontFace: "Calibri", color: theme.primary, bold: true } },
        { text: item.text, options: { fontSize: 10, fontFace: "Calibri", color: "525252", bold: false } }
      ];
      if (idx < pillar.items.length - 1) {
        parts[parts.length - 1].options.breakLine = true;
      }
      return parts;
    }).flat();

    slide.addText(bulletTexts, {
      x: cx + 0.3, y: cy + 0.78, w: colW - 0.55, h: rowH - 0.95,
      fontSize: 10, fontFace: "Calibri",
      color: "525252", bold: false,
      align: "left", valign: "top",
      paraSpaceAfter: 6,
      margin: 0
    });
  });

  // === Page number badge ===
  slide.addShape(pres.shapes.OVAL, {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fill: { color: theme.secondary }
  });
  slide.addText("2", {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fontSize: 12, fontFace: "Calibri",
    color: "FFFFFF", bold: true,
    align: "center", valign: "middle"
  });

  return slide;
}

// Standalone preview
if (require.main === module) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';
  const theme = {
    primary: "03045e",
    secondary: "0077b6",
    accent: "90e0ef",
    light: "caf0f8",
    bg: "caf0f8"
  };
  createSlide(pres, theme);
  pres.writeFile({ fileName: "slide-02-preview.pptx" });
}

module.exports = { createSlide, slideConfig };
