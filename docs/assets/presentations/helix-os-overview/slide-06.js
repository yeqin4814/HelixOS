const pptxgen = require("pptxgenjs");

const slideConfig = {
  type: 'content',
  index: 6,
  title: 'Multi-Format Ingestion & Knowledge Extraction'
};

function createSlide(pres, theme) {
  const slide = pres.addSlide();
  slide.background = { color: theme.bg };

  // Header
  slide.addText(slideConfig.title, {
    x: 0.5, y: 0.4, w: 9, h: 0.6,
    fontSize: 28, fontFace: "Arial",
    color: theme.accent, bold: true
  });

  // Steps
  const steps = [
    { icon: "📄", title: "Ingest", body: "Drag & drop PDF, Word, or URLs directly into the workspace." },
    { icon: "⚙️", title: "Convert", body: "MarkItDown backend transforms complex docs into clean Markdown." },
    { icon: "🏷️", title: "Annotate", body: "Automated extraction of DOIs, authors, and citation metadata." },
    { icon: "📚", title: "Library", body: "Structured repository for all scientific knowledge assets." }
  ];

  steps.forEach((s, idx) => {
    // Icon circle
    slide.addShape(pres.shapes.OVAL, {
      x: 0.5 + (idx * 2.3), y: 1.5, w: 0.8, h: 0.8,
      fill: { color: theme.secondary },
      line: { color: theme.accent, width: 2 }
    });
    slide.addText(s.icon, {
      x: 0.5 + (idx * 2.3), y: 1.5, w: 0.8, h: 0.8,
      fontSize: 24, align: "center", valign: "middle"
    });

    slide.addText(s.title, {
      x: 0.5 + (idx * 2.3), y: 2.4, w: 2.0, h: 0.4,
      fontSize: 18, fontFace: "Arial",
      color: theme.accent, bold: true, align: "center"
    });

    slide.addText(s.body, {
      x: 0.5 + (idx * 2.3), y: 2.8, w: 2.0, h: 1.2,
      fontSize: 12, fontFace: "Arial",
      color: "FFFFFF", align: "center"
    });
  });

  // Flow arrow
  slide.addShape(pres.shapes.LINE, {
    x: 1.3, y: 1.9, w: 1.5, h: 0,
    line: { color: theme.light, width: 2, dashType: "dash" }
  });
  slide.addShape(pres.shapes.LINE, {
    x: 3.6, y: 1.9, w: 1.5, h: 0,
    line: { color: theme.light, width: 2, dashType: "dash" }
  });
  slide.addShape(pres.shapes.LINE, {
    x: 5.9, y: 1.9, w: 1.5, h: 0,
    line: { color: theme.light, width: 2, dashType: "dash" }
  });

  // Page Number
  slide.addShape(pres.shapes.OVAL, {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fill: { color: theme.secondary }
  });
  slide.addText("06", {
    x: 9.3, y: 5.1, w: 0.4, h: 0.4,
    fontSize: 12, fontFace: "Arial",
    color: "FFFFFF", bold: true, align: "center", valign: "middle"
  });

  return slide;
}

if (require.main === module) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';
  const theme = {
    primary: "0F172A",
    secondary: "1E293B",
    accent: "22C55E",
    light: "94A3B8",
    bg: "020617"
  };
  createSlide(pres, theme);
  pres.writeFile({ fileName: "slide-06-preview.pptx" });
}

module.exports = { createSlide, slideConfig };
