// slide-01.js — Combined: Helix OS Overview (Single Impactful Slide)
const pptxgen = require("pptxgenjs");

const slideConfig = {
  type: 'content',
  index: 1,
  title: 'Helix OS — Decision-Intelligence OS'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  slide.background = { color: "FFFFFF" };

  // =====================================================
  // LEFT PANEL — Dark navy branding zone (0 → 3.3")
  // =====================================================
  const panelW = 3.3;

  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: panelW, h: 5.625,
    fill: { color: theme.primary }
  });

  // Decorative glow circles
  slide.addShape(pres.shapes.OVAL, {
    x: -1.0, y: -0.8, w: 3.2, h: 3.2,
    fill: { color: theme.secondary, transparency: 80 }
  });
  slide.addShape(pres.shapes.OVAL, {
    x: 1.5, y: 3.8, w: 2.8, h: 2.8,
    fill: { color: theme.secondary, transparency: 85 }
  });

  // Top label pill
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.35, y: 0.45, w: 2.6, h: 0.28,
    fill: { color: theme.accent, transparency: 60 },
    rectRadius: 0.14
  });
  slide.addText("DECISION-INTELLIGENCE OS", {
    x: 0.35, y: 0.45, w: 2.6, h: 0.28,
    fontSize: 7.5, fontFace: "Calibri",
    color: theme.light, bold: true,
    align: "center", valign: "middle",
    charSpacing: 2.5, margin: 0
  });

  // Main title
  slide.addText("Helix OS", {
    x: 0.35, y: 0.9, w: 2.7, h: 0.7,
    fontSize: 36, fontFace: "Georgia",
    color: theme.light, bold: true,
    align: "left", valign: "middle",
    margin: 0
  });

  // Subtitle
  slide.addText("Strategic Platform\nOverview", {
    x: 0.35, y: 1.6, w: 2.7, h: 0.5,
    fontSize: 14, fontFace: "Calibri",
    color: theme.accent, bold: false,
    align: "left", valign: "top",
    margin: 0
  });

  // Thin divider
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.35, y: 2.3, w: 1.8, h: 0.02,
    fill: { color: theme.accent, transparency: 40 }
  });

  // Stage & architecture
  slide.addText("Robust MVP Stage", {
    x: 0.35, y: 2.5, w: 2.7, h: 0.25,
    fontSize: 11, fontFace: "Calibri",
    color: theme.light, bold: true,
    align: "left", valign: "middle",
    margin: 0
  });

  slide.addText("Fully Modular Architecture", {
    x: 0.35, y: 2.75, w: 2.7, h: 0.22,
    fontSize: 10, fontFace: "Calibri",
    color: theme.accent, bold: false,
    align: "left", valign: "middle",
    margin: 0
  });

  slide.addText("Domain services, data persistence, and UI routes — each independently scalable.", {
    x: 0.35, y: 3.05, w: 2.6, h: 0.5,
    fontSize: 8.5, fontFace: "Calibri",
    color: theme.accent, bold: false, italic: true,
    align: "left", valign: "top",
    margin: 0
  });

  // Bottom compliance badges
  const badges = ["FDA 21 CFR Part 11", "OMOP-Ready", "Crypto-Signed Audit"];
  badges.forEach((badge, i) => {
    const by = 4.3 + i * 0.35;
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.35, y: by, w: 2.2, h: 0.26,
      fill: { color: theme.secondary, transparency: 40 },
      rectRadius: 0.13
    });
    slide.addText("✓  " + badge, {
      x: 0.35, y: by, w: 2.2, h: 0.26,
      fontSize: 7.5, fontFace: "Calibri",
      color: theme.light, bold: false,
      align: "center", valign: "middle",
      margin: 0
    });
  });

  // =====================================================
  // RIGHT PANEL — 4 Capability Cards (3.3" → 10")
  // =====================================================
  const rightX = 3.6;
  const cardW = 3.0;
  const cardH = 2.45;
  const gapX = 0.3;
  const gapY = 0.22;
  const topY = 0.25;

  const pillars = [
    {
      icon: "⚡",
      title: "AI Orchestration & Trust",
      subtitle: "The Decision Intelligence layer",
      barColor: "0077b6",
      items: [
        { b: "Model Registry", t: "LLM lifecycle, eval & domain selection" },
        { b: "Agent Marketplace", t: "Scouts & Agents by domain" },
        { b: "Compliance (ACIM)", t: "FDA-compliant crypto-signed audits" }
      ]
    },
    {
      icon: "🏛",
      title: "Operations & Enterprise",
      subtitle: "Control plane for the organization",
      barColor: "00b4d8",
      items: [
        { b: "Command Center", t: "Mission triage & system health" },
        { b: "Lineage Tracking", t: "Source-to-insight provenance" },
        { b: "Governance", t: "Data access & AI usage guardrails" }
      ]
    },
    {
      icon: "🔬",
      title: "Collaborative Research",
      subtitle: "Humans meet machine intelligence",
      barColor: "0077b6",
      items: [
        { b: "Research Notebook", t: "Document ingestion & synthesis" },
        { b: "Evidence Center", t: "Verified findings repository" },
        { b: "Dossier Engine", t: "Automated submission authoring" }
      ]
    },
    {
      icon: "🗄",
      title: "Data Infrastructure",
      subtitle: "Mature accelerators for real-world data",
      barColor: "00b4d8",
      items: [
        { b: "OMOP Conversion", t: "RWE to common data models" },
        { b: "Canvas", t: "Visual pathway mapping" },
        { b: "Partnership Intel", t: "Alliance & data partner mgmt" }
      ]
    }
  ];

  pillars.forEach((pillar, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = rightX + col * (cardW + gapX);
    const cy = topY + row * (cardH + gapY);

    // Card background with subtle shadow
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: cx, y: cy, w: cardW, h: cardH,
      fill: { color: "F8FAFC" },
      rectRadius: 0.08,
      line: { color: "E2E8F0", width: 0.5 },
      shadow: { type: "outer", blur: 4, offset: 1, angle: 135, color: "000000", opacity: 0.06 }
    });

    // Left accent bar
    slide.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy + 0.1, w: 0.05, h: cardH - 0.2,
      fill: { color: pillar.barColor }
    });

    // Icon circle
    slide.addShape(pres.shapes.OVAL, {
      x: cx + 0.18, y: cy + 0.15, w: 0.38, h: 0.38,
      fill: { color: pillar.barColor, transparency: 85 }
    });
    slide.addText(pillar.icon, {
      x: cx + 0.18, y: cy + 0.15, w: 0.38, h: 0.38,
      fontSize: 14, align: "center", valign: "middle", margin: 0
    });

    // Title
    slide.addText(pillar.title, {
      x: cx + 0.65, y: cy + 0.12, w: cardW - 0.8, h: 0.28,
      fontSize: 11.5, fontFace: "Georgia",
      color: theme.primary, bold: true,
      align: "left", valign: "middle", margin: 0
    });

    // Subtitle
    slide.addText(pillar.subtitle, {
      x: cx + 0.65, y: cy + 0.38, w: cardW - 0.8, h: 0.2,
      fontSize: 7.5, fontFace: "Calibri",
      color: "737373", bold: false, italic: true,
      align: "left", valign: "middle", margin: 0
    });

    // Divider inside card
    slide.addShape(pres.shapes.RECTANGLE, {
      x: cx + 0.2, y: cy + 0.64, w: cardW - 0.4, h: 0.008,
      fill: { color: "E2E8F0" }
    });

    // Bullet items — each as separate text for precise control
    pillar.items.forEach((item, j) => {
      const itemY = cy + 0.72 + j * 0.52;

      // Bold key
      slide.addText([
        { text: "●  ", options: { fontSize: 6, color: pillar.barColor } },
        { text: item.b, options: { fontSize: 9, fontFace: "Calibri", color: theme.primary, bold: true } }
      ], {
        x: cx + 0.22, y: itemY, w: cardW - 0.4, h: 0.2,
        align: "left", valign: "middle", margin: 0
      });

      // Description
      slide.addText(item.t, {
        x: cx + 0.42, y: itemY + 0.18, w: cardW - 0.6, h: 0.22,
        fontSize: 7.5, fontFace: "Calibri",
        color: "737373", bold: false,
        align: "left", valign: "top", margin: 0
      });
    });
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
  pres.writeFile({ fileName: "./output/helix-os-overview.pptx" });
}

module.exports = { createSlide, slideConfig };