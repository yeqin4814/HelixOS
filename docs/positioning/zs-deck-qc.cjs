/**
 * ZS deck QC utility.
 *
 * Checks:
 * - title line count
 * - approximate body word count
 * - presence of source footnotes
 *
 * Usage:
 *   node docs/positioning/zs-deck-qc.cjs docs/positioning/zs-template-scaffold-deck.pptx
 *   node docs/positioning/zs-deck-qc.cjs docs/positioning/*.pptx
 */
const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const xml2js = require("xml2js");

const WIDE_WIDTH_IN = 13.33;
const WIDE_HEIGHT_IN = 7.5;
const EMU_PER_IN = 914400;

function emuToIn(value) {
  return Number(value || 0) / EMU_PER_IN;
}

function words(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function wordCount(text) {
  return words(text).length;
}

function flattenParagraph(paragraph) {
  const runs = paragraph["a:r"] || [];
  const fields = paragraph["a:fld"] || [];
  const texts = [];
  for (const run of runs) {
    if (typeof run["a:t"] === "string") {
      texts.push(run["a:t"]);
    } else if (Array.isArray(run["a:t"])) {
      texts.push(run["a:t"].join(""));
    }
  }
  for (const field of fields) {
    if (typeof field["a:t"] === "string") {
      texts.push(field["a:t"]);
    } else if (Array.isArray(field["a:t"])) {
      texts.push(field["a:t"].join(""));
    }
  }
  return texts.join("");
}

function getParagraphFontSizes(paragraph) {
  const sizes = [];
  for (const run of paragraph["a:r"] || []) {
    const sz = run["a:rPr"]?.[0]?.$?.sz;
    if (sz) sizes.push(Number(sz) / 100);
  }
  const endSize = paragraph["a:endParaRPr"]?.[0]?.$?.sz;
  if (endSize) sizes.push(Number(endSize) / 100);
  return sizes;
}

function getTextFrameInfo(shape) {
  const xfrm = shape["p:spPr"]?.[0]?.["a:xfrm"]?.[0];
  const off = xfrm?.["a:off"]?.[0]?.$ || {};
  const ext = xfrm?.["a:ext"]?.[0]?.$ || {};
  const paragraphs = shape["p:txBody"]?.[0]?.["a:p"] || [];
  const lines = paragraphs.map(flattenParagraph);
  const text = lines.join("\n").replace(/\u00A0/g, " ").trim();
  const fontSizes = paragraphs.flatMap(getParagraphFontSizes);
  const ph = shape["p:nvSpPr"]?.[0]?.["p:nvPr"]?.[0]?.["p:ph"]?.[0]?.$?.type || "body";
  return {
    text,
    lines: lines.filter((line) => line.trim().length > 0),
    x: emuToIn(off.x),
    y: emuToIn(off.y),
    w: emuToIn(ext.cx),
    h: emuToIn(ext.cy),
    fontSize: fontSizes.length ? Math.max(...fontSizes) : 0,
    placeholderType: ph,
  };
}

function isPageNumber(item) {
  return /^\d{1,2}$/.test(item.text) && item.y > 6.7 && item.w < 1.0;
}

function isFootnote(item) {
  if (!item.text || isPageNumber(item)) return false;
  if (item.y >= 6.45 && wordCount(item.text) >= 3) return true;
  return /^source\s*:/i.test(item.text);
}

function classifyTitle(items) {
  const explicit = items.find((item) => ["title", "ctrTitle", "subTitle"].includes(item.placeholderType));
  if (explicit) return explicit;
  const topBand = items
    .filter((item) => item.y <= 1.9 && !isPageNumber(item) && !isFootnote(item) && wordCount(item.text) > 1)
    .sort((a, b) => b.fontSize - a.fontSize || a.y - b.y);
  if (topBand[0]) return topBand[0];
  const fallback = items
    .filter((item) => !isPageNumber(item) && !isFootnote(item) && wordCount(item.text) > 0)
    .sort((a, b) => b.fontSize - a.fontSize || a.y - b.y);
  return fallback[0] || null;
}

function classifyBody(items, titleItem) {
  return items.filter((item) => {
    if (!item.text) return false;
    if (item === titleItem) return false;
    if (isPageNumber(item) || isFootnote(item)) return false;
    if (item.fontSize < 10 && wordCount(item.text) < 3) return false;
    return true;
  });
}

async function parseSlide(zip, filePath) {
  const xml = await zip.file(filePath).async("string");
  const parsed = await xml2js.parseStringPromise(xml);
  const shapes = parsed["p:sld"]?.["p:cSld"]?.[0]?.["p:spTree"]?.[0]?.["p:sp"] || [];
  return shapes.map(getTextFrameInfo).filter((item) => item.text);
}

async function inspectDeck(deckPath) {
  const data = fs.readFileSync(deckPath);
  const zip = await JSZip.loadAsync(data);
  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => {
      const aNum = Number(a.match(/slide(\d+)\.xml$/)[1]);
      const bNum = Number(b.match(/slide(\d+)\.xml$/)[1]);
      return aNum - bNum;
    });

  const slideReports = [];
  for (const slideFile of slideFiles) {
    const items = await parseSlide(zip, slideFile);
    const title = classifyTitle(items);
    const bodyItems = classifyBody(items, title);
    const footnotes = items.filter(isFootnote);
    const bodyWordTotal = bodyItems.reduce((sum, item) => sum + wordCount(item.text), 0);
    const titleLines = title ? title.lines.length : 0;
    const issues = [];
    if (!title) {
      issues.push("missing title");
    } else if (titleLines > 2) {
      issues.push(`title has ${titleLines} lines`);
    }
    if (bodyWordTotal > 60) {
      issues.push(`body has ${bodyWordTotal} words`);
    }
    if (footnotes.length === 0) {
      issues.push("missing source footnote");
    }
    slideReports.push({
      slideNumber: Number(slideFile.match(/slide(\d+)\.xml$/)[1]),
      title: title?.text || "<missing>",
      titleLines,
      bodyWords: bodyWordTotal,
      hasFootnote: footnotes.length > 0,
      issues,
    });
  }

  return {
    deckPath,
    layout: `${WIDE_WIDTH_IN}x${WIDE_HEIGHT_IN}`,
    slides: slideReports,
  };
}

function isFootnoteExempt(slide) {
  if (slide.slideNumber === 1) return true;
  const title = slide.title.toLowerCase();
  if (title.includes("thank you")) return true;
  if (title.includes("section divider")) return true;
  if (slide.bodyWords <= 20 && !slide.hasFootnote && !/source|data|metric|evidence|chart|study|survey|analysis/.test(title)) {
    return true;
  }
  return false;
}

function printReport(report) {
  console.log(`\nDeck: ${report.deckPath}`);
  console.log(`Layout: ${report.layout}`);
  for (const slide of report.slides) {
    const effectiveIssues = slide.issues.filter((issue) => issue !== "missing source footnote" || !isFootnoteExempt(slide));
    const warnings = [];
    const status = effectiveIssues.length ? "FAIL" : "PASS";
    console.log(`Slide ${String(slide.slideNumber).padStart(2, "0")}: ${status}`);
    console.log(`  Title: ${slide.title}`);
    console.log(`  Title lines: ${slide.titleLines} | Body words: ${slide.bodyWords} | Footnote: ${slide.hasFootnote ? "yes" : "no"}`);
    if (effectiveIssues.length) {
      console.log(`  Issues: ${effectiveIssues.join("; ")}`);
    }
    if (warnings.length) {
      console.log(`  Warnings: ${warnings.join("; ")}`);
    }
  }
}

async function main() {
  const inputPaths = process.argv.slice(2);
  if (inputPaths.length === 0) {
    console.error("Usage: node docs/positioning/zs-deck-qc.cjs <deck.pptx> [...more decks]");
    process.exit(1);
  }

  let failures = 0;
  for (const inputPath of inputPaths) {
    const deckPath = path.resolve(process.cwd(), inputPath);
    if (!fs.existsSync(deckPath)) {
      console.error(`Missing file: ${deckPath}`);
      failures += 1;
      continue;
    }
    const report = await inspectDeck(deckPath);
    printReport(report);
    failures += report.slides.filter((slide) => slide.issues.some((issue) => issue !== "missing source footnote" || !isFootnoteExempt(slide))).length;
  }

  if (failures > 0) {
    console.error(`\nZS QC found ${failures} slide-level issue(s).`);
    process.exit(2);
  }

  console.log("\nZS QC passed with no slide-level issues.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});