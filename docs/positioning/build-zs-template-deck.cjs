/**
 * ZS template deck scaffold.
 * Reference template: docs/positioning/Sample Slides.pptx
 * Guidance: docs/positioning/ZS_EXECUTIVE_SLIDE_STANDARD.md
 * Implementation tokens: docs/positioning/ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md
 *
 * Build:
 *   node docs/positioning/build-zs-template-deck.cjs
 */
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const SHAPES = new pptxgen().shapes;

const W = 13.33;
const H = 7.5;
const M = 0.6;

// Extracted from the ZS sample template theme and layout placeholders.
const C = {
  black: "000000",
  white: "FFFFFF",
  ink: "1A1628",
  grey: "75737D",
  orange: "EC7200",
  teal: "32A29B",
  yellow: "EAC959",
  blue: "408CFF",
  green: "7FD07D",
  line: "D9D9D9",
  paper: "F7F7F7",
};

const TITLE_FONT = "Times New Roman";
const BODY_FONT = "Arial";
const ASSET_DIR = path.join(__dirname, "zs-assets");
const FOOTER_MARK_PATH = path.join(ASSET_DIR, "footer-mark.emf");
const TITLE_PHOTO_PATH = path.join(ASSET_DIR, "title-photo.png");
const TITLE_PANEL_PATH = path.join(ASSET_DIR, "title-panel.png");

function shadow() {
  return { type: "outer", color: "000000", blur: 2, offset: 1, angle: 45, opacity: 0.12 };
}

function ensureTitleLength(title) {
  const lines = String(title).split("\n");
  if (lines.length > 2) {
    throw new Error(`ZS title exceeds 2 lines: ${title}`);
  }
}

function countWords(text) {
  return String(text)
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function ensureBodyWordCount(text, maxWords = 60) {
  const words = countWords(text);
  if (words > maxWords) {
    throw new Error(`ZS body exceeds ${maxWords} words: found ${words}`);
  }
}

function addPageNumber(slide, value) {
  slide.addText(String(value).padStart(2, "0"), {
    x: W - 0.95,
    y: H - 0.36,
    w: 0.45,
    h: 0.2,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 10,
    color: C.grey,
    align: "right",
  });
}

function addSourceFootnote(slide, sourceText) {
  slide.addShape(SHAPES.LINE, {
    x: M,
    y: H - 1.0,
    w: W - 2 * M,
    h: 0,
    line: { color: C.line, width: 1 },
  });
  slide.addText(sourceText, {
    x: M,
    y: H - 0.84,
    w: W - 2 * M - 0.5,
    h: 0.24,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 9,
    color: C.grey,
  });
}

function addContentFooter(slide, pageNumber, opts = {}) {
  slide.addText(opts.confidentialText ?? "© 2021 ZS | Confidential", {
    x: M,
    y: H - 0.36,
    w: 2.4,
    h: 0.2,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 9,
    color: C.grey,
  });
  addPageNumber(slide, pageNumber);
}

function addTitleLayoutArt(slide) {
  if (fs.existsSync(TITLE_PHOTO_PATH)) {
    slide.addImage({ path: TITLE_PHOTO_PATH, x: 0.6, y: 0.6, w: 1.65, h: 1.3 });
  }
  if (fs.existsSync(TITLE_PANEL_PATH)) {
    slide.addImage({ path: TITLE_PANEL_PATH, x: 9.33, y: 0, w: 4.0, h: 5.33 });
  }
  if (fs.existsSync(FOOTER_MARK_PATH)) {
    slide.addImage({ path: FOOTER_MARK_PATH, x: 0.6, y: 6.74, w: 2.28, h: 0.2 });
  }
}

function addInsightTitle(slide, title, opts = {}) {
  ensureTitleLength(title);
  slide.addText(title, {
    x: M,
    y: opts.y ?? 0.5,
    w: opts.w ?? 12.0,
    h: opts.h ?? 0.8,
    margin: 0,
    fontFace: TITLE_FONT,
    fontSize: opts.fontSize ?? 32,
    bold: true,
    color: opts.color ?? C.ink,
    lineSpacingMultiple: 1.0,
  });
}

function addContextLine(slide, text, opts = {}) {
  slide.addText(text, {
    x: M,
    y: opts.y ?? 1.25,
    w: opts.w ?? 11.8,
    h: opts.h ?? 0.3,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: opts.fontSize ?? 18,
    color: opts.color ?? C.grey,
  });
}

function addBulletList(slide, bullets, opts = {}) {
  const text = bullets.join(" ");
  ensureBodyWordCount(text, opts.maxWords ?? 60);

  let y = opts.y ?? 2.0;
  bullets.forEach((bullet) => {
    slide.addText([{ text: "• ", options: { bold: true } }, { text: bullet }], {
      x: opts.x ?? M,
      y,
      w: opts.w ?? 5.5,
      h: 0.35,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: opts.fontSize ?? 18,
      color: opts.color ?? C.ink,
      breakLine: false,
    });
    y += opts.step ?? 0.42;
  });
}

function addCalloutBox(slide, title, body, opts = {}) {
  ensureBodyWordCount(body, opts.maxWords ?? 30);
  slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
    x: opts.x,
    y: opts.y,
    w: opts.w,
    h: opts.h,
    rectRadius: 0.06,
    fill: { color: opts.fill ?? C.white },
    line: { color: opts.line ?? C.line, width: 1 },
    shadow: shadow(),
  });
  slide.addText(title, {
    x: opts.x + 0.2,
    y: opts.y + 0.15,
    w: opts.w - 0.4,
    h: 0.28,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: opts.titleFontSize ?? 18,
    bold: true,
    color: opts.titleColor ?? C.ink,
  });
  slide.addText(body, {
    x: opts.x + 0.2,
    y: opts.y + 0.48,
    w: opts.w - 0.4,
    h: opts.h - 0.63,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: opts.bodyFontSize ?? 16,
    color: opts.bodyColor ?? C.grey,
    valign: "mid",
  });
}

function addSectionDivider(slide, sectionNumber, sectionTitle, dark = true) {
  slide.background = { color: dark ? C.ink : C.white };
  slide.addText(String(sectionNumber).padStart(2, "0"), {
    x: M,
    y: 1.2,
    w: 1.0,
    h: 0.4,
    margin: 0,
    fontFace: BODY_FONT,
    fontSize: 18,
    bold: true,
    color: dark ? C.orange : C.grey,
  });
  slide.addText(sectionTitle, {
    x: M,
    y: 2.2,
    w: 8.5,
    h: 1.1,
    margin: 0,
    fontFace: TITLE_FONT,
    fontSize: 36,
    bold: true,
    color: dark ? C.white : C.ink,
  });
}

function addThreeColumnInsightSlide(pres) {
  const slide = pres.addSlide();
  slide.background = { color: C.white };

  addInsightTitle(slide, "Three coordinated actions improve trusted AI adoption");
  addContextLine(slide, "Use this as a starting point for ZS-style executive narrative slides.");

  const cards = [
    {
      title: "Clarify the decision",
      body: "State the business question in plain language before introducing the proof.",
      color: C.orange,
    },
    {
      title: "Show the evidence",
      body: "Use one visual or one clean callout to carry the majority of the story.",
      color: C.teal,
    },
    {
      title: "Land the implication",
      body: "End with what leadership should do, fund, or change next.",
      color: C.blue,
    },
  ];

  const cardW = 3.9;
  const gap = 0.32;
  cards.forEach((card, index) => {
    const x = M + index * (cardW + gap);
    slide.addShape(SHAPES.ROUNDED_RECTANGLE, {
      x,
      y: 2.0,
      w: cardW,
      h: 2.5,
      rectRadius: 0.05,
      fill: { color: C.white },
      line: { color: C.line, width: 1 },
      shadow: shadow(),
    });
    slide.addShape(SHAPES.RECTANGLE, {
      x,
      y: 2.0,
      w: cardW,
      h: 0.08,
      fill: { color: card.color },
      line: { color: card.color, width: 0 },
    });
    slide.addText(card.title, {
      x: x + 0.2,
      y: 2.25,
      w: cardW - 0.4,
      h: 0.35,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 18,
      bold: true,
      color: C.ink,
    });
    slide.addText(card.body, {
      x: x + 0.2,
      y: 2.7,
      w: cardW - 0.4,
      h: 1.1,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 16,
      color: C.grey,
      valign: "mid",
    });
  });

  addSourceFootnote(slide, "Source: Replace with client-approved footnote before distribution.");
  addContentFooter(slide, 2);
}

function buildDeck() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Helix OS";
  pres.company = "Helix OS";
  pres.subject = "ZS template deck scaffold";
  pres.title = "ZS template deck scaffold";
  pres.lang = "en-US";

  // Slide 1: title / cover pattern
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTitleLayoutArt(slide);
    slide.addText("Sample project name", {
      x: M,
      y: 0.6,
      w: 1.65,
      h: 1.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 1,
      color: C.white,
    });
    slide.addText("Executive title written as an answer\nnot as a topic", {
      x: M,
      y: 2.34,
      w: 6.3,
      h: 1.82,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 36,
      bold: true,
      color: C.ink,
      lineSpacingMultiple: 1.0,
    });
    slide.addText("Prepared for client name", {
      x: M,
      y: 4.58,
      w: 6.3,
      h: 0.3,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 18,
      color: C.ink,
    });
    slide.addText("Month YYYY", {
      x: M,
      y: 4.92,
      w: 6.3,
      h: 0.2,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 11,
      color: C.grey,
    });
    slide.addText(
      "This document is solely for the use of internal or client-approved audiences. Replace with the appropriate confidentiality statement before distribution.",
      {
        x: M,
        y: 5.59,
        w: 6.3,
        h: 0.34,
        margin: 0,
        fontFace: BODY_FONT,
        fontSize: 10,
        color: C.grey,
      }
    );
    slide.addText("Office and contact number", {
      x: M,
      y: 6.01,
      w: 6.3,
      h: 0.17,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 10,
      color: C.grey,
    });
  }

  addThreeColumnInsightSlide(pres);

  // Slide 3: section divider pattern
  {
    const slide = pres.addSlide();
    addSectionDivider(slide, 1, "Section divider title", true);
    addPageNumber(slide, 3);
  }

  // Slide 4: two-column content pattern
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addInsightTitle(slide, "A two-column layout keeps one message and one proof in view");
    addContextLine(slide, "Left side carries the recommendation. Right side carries the supporting structure.");
    addBulletList(slide, [
      "Lead with the implication leadership should care about.",
      "Keep the left column to short evidence statements.",
      "Use the right column for a chart, process, or framework.",
    ], { x: M, y: 2.0, w: 5.1, maxWords: 35, fontSize: 18, step: 0.44 });
    addCalloutBox(slide, "Visual placeholder", "Swap this area for a chart, matrix, or diagram. Keep labels direct and footnotes on-slide.", {
      x: 6.9,
      y: 1.95,
      w: 5.7,
      h: 3.4,
      fill: C.paper,
      titleFontSize: 18,
      bodyFontSize: 16,
    });
    addSourceFootnote(slide, "Source: Replace with source citation or remove if no external data is shown.");
    addContentFooter(slide, 4);
  }

  // Slide 5: end slide pattern
  {
    const slide = pres.addSlide();
    slide.background = { color: C.white };
    addTitleLayoutArt(slide);
    slide.addText("Thank you!", {
      x: M,
      y: 2.6,
      w: 6.2,
      h: 0.9,
      margin: 0,
      fontFace: TITLE_FONT,
      fontSize: 36,
      bold: true,
      color: C.ink,
    });
    slide.addText("Replace with contact details or discussion prompt if needed.", {
      x: M,
      y: 4.45,
      w: 6.2,
      h: 0.35,
      margin: 0,
      fontFace: BODY_FONT,
      fontSize: 18,
      color: C.grey,
    });
  }

  return pres;
}

module.exports = {
  buildDeck,
  addInsightTitle,
  addContextLine,
  addBulletList,
  addCalloutBox,
  addSourceFootnote,
  addContentFooter,
  addTitleLayoutArt,
  addSectionDivider,
  ensureTitleLength,
  ensureBodyWordCount,
  TOKENS: { W, H, M, C, TITLE_FONT, BODY_FONT, FOOTER_MARK_PATH, TITLE_PHOTO_PATH, TITLE_PANEL_PATH },
};

if (require.main === module) {
  const out = "/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/positioning/zs-template-scaffold-deck.pptx";
  buildDeck().writeFile({ fileName: out }).then(() => console.log("WROTE " + out));
}