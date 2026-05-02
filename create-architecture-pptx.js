#!/usr/bin/env node
/**
 * HelixOS Multiagent Architecture Presentation Generator
 * Uses PptxGenJS to create a professional 16x9 presentation
 * 
 * Design: Midnight Executive palette (Navy + Ice Blue + White)
 * Run: node create-architecture-pptx.js
 */

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.author = 'HelixOS Team';
pres.title = 'HelixOS Multiagent Architecture';

// ============================================================================
// DESIGN SYSTEM
// ============================================================================

const colors = {
  darkNavy: "1E2761",    // 70% dominance
  iceBlue: "CADCFC",     // 20% supporting
  white: "FFFFFF",       // 10% supporting
  accent: "0891B2",      // Teal accent
  lightGray: "F1F1F1",   // Backgrounds
  darkText: "1E293B",    // Body text
  mutedText: "64748B"    // Secondary text
};

const typography = {
  titleSize: 40,         // Slide titles
  sectionSize: 24,       // Section headers
  bodySize: 14,          // Body text
  captionSize: 11        // Captions
};

// Shadow effect for depth
const shadowEffect = {
  type: "outer",
  blur: 6,
  offset: 2,
  color: "000000",
  opacity: 0.15
};

// Helper: Add title slide layout
function addTitleSlide(pres, title, subtitle) {
  const slide = pres.addSlide();
  slide.background = { color: colors.darkNavy };
  
  // Accent bar on left
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.08, h: 5.625,
    fill: { color: colors.accent },
    line: { type: "none" }
  });
  
  // Title
  slide.addText(title, {
    x: 0.5, y: 1.5, w: 8.5, h: 1.2,
    fontSize: 48, bold: true, color: colors.white,
    fontFace: "Calibri", align: "left", margin: 0
  });
  
  // Subtitle
  slide.addText(subtitle, {
    x: 0.5, y: 2.8, w: 8.5, h: 0.8,
    fontSize: 24, color: colors.iceBlue,
    fontFace: "Calibri", align: "left", margin: 0
  });
}

// Helper: Add content slide with accent header
function addContentSlide(pres, title, hasAccent = true) {
  const slide = pres.addSlide();
  slide.background = { color: colors.white };
  
  if (hasAccent) {
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0, y: 0, w: 0.08, h: 5.625,
      fill: { color: colors.accent },
      line: { type: "none" }
    });
  }
  
  // Header bar
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.08, y: 0, w: 9.92, h: 0.7,
    fill: { color: colors.darkNavy },
    line: { type: "none" }
  });
  
  // Title in header
  slide.addText(title, {
    x: 0.5, y: 0.08, w: 8.5, h: 0.54,
    fontSize: typography.titleSize, bold: true,
    color: colors.white, fontFace: "Calibri",
    align: "left", valign: "middle", margin: 0
  });
  
  return slide;
}

// ============================================================================
// SLIDE 1: TITLE SLIDE
// ============================================================================

addTitleSlide(pres, 
  "HelixOS",
  "Multiagent Architecture Overview"
);

// ============================================================================
// SLIDE 2: EXECUTIVE OVERVIEW
// ============================================================================

const slide2 = addContentSlide(pres, "Executive Overview");

slide2.addText([
  { text: "Sophisticated hierarchical multiagent system orchestrated via LangGraph", 
    options: { fontSize: typography.bodySize, breakLine: true } },
  { text: "\n11 Platform Agents coordinating 50+ specialized sub-agents", 
    options: { fontSize: typography.bodySize, bold: true, breakLine: true, color: colors.accent } },
  { text: "\n173,276 lines of production code (TypeScript/React)", 
    options: { fontSize: typography.bodySize, breakLine: true } }
], {
  x: 0.5, y: 1.0, w: 9, h: 2.5,
  fontFace: "Calibri", color: colors.darkText, align: "left", margin: 0
});

// Stats boxes
const statBoxes = [
  { label: "Platform Agents", value: "11", y: 3.7 },
  { label: "Sub-Agents", value: "50+", y: 3.7 },
  { label: "Source LOC", value: "173K", y: 3.7 }
];

let xPos = 0.5;
statBoxes.forEach((stat, idx) => {
  // Box background
  slide2.addShape(pres.shapes.RECTANGLE, {
    x: xPos, y: stat.y, w: 2.8, h: 1.2,
    fill: { color: colors.lightGray },
    line: { color: colors.iceBlue, width: 2 },
    shadow: shadowEffect
  });
  
  // Value
  slide2.addText(stat.value, {
    x: xPos, y: stat.y + 0.15, w: 2.8, h: 0.5,
    fontSize: 32, bold: true, color: colors.accent,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  // Label
  slide2.addText(stat.label, {
    x: xPos, y: stat.y + 0.65, w: 2.8, h: 0.4,
    fontSize: typography.captionSize, color: colors.mutedText,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  xPos += 3.2;
});

// ============================================================================
// SLIDE 3: SYSTEM TOPOLOGY
// ============================================================================

const slide3 = addContentSlide(pres, "System Architecture");

// User layer
slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 3, y: 1.0, w: 4, h: 0.6,
  fill: { color: colors.iceBlue }, rectRadius: 0.1,
  line: { color: colors.darkNavy, width: 1 }
});
slide3.addText("User Interfaces", {
  x: 3, y: 1.0, w: 4, h: 0.6,
  fontSize: typography.sectionSize, bold: true, color: colors.darkText,
  fontFace: "Calibri", align: "center", valign: "middle", margin: 0
});

// Arrow down
slide3.addShape(pres.shapes.LINE, {
  x: 5, y: 1.6, w: 0, h: 0.4,
  line: { color: colors.mutedText, width: 2 }
});

// Orchestrator layer
slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 2.5, y: 2.0, w: 5, h: 0.6,
  fill: { color: colors.darkNavy }, rectRadius: 0.1,
  line: { color: colors.accent, width: 2 }
});
slide3.addText("Maestro Orchestrator (Router/Dispatcher)", {
  x: 2.5, y: 2.0, w: 5, h: 0.6,
  fontSize: typography.sectionSize, bold: true, color: colors.white,
  fontFace: "Calibri", align: "center", valign: "middle", margin: 0
});

// Arrow down
slide3.addShape(pres.shapes.LINE, {
  x: 5, y: 2.6, w: 0, h: 0.4,
  line: { color: colors.mutedText, width: 2 }
});

// Platform agents layer
const agents = [
  "Quality", "Policy", "Access", "Evidence",
  "Search", "Insights", "KPI", "Marketplace"
];

const agentW = 1.0;
const agentH = 0.5;
let agentX = 1.0;

agents.forEach((agent, idx) => {
  if (idx === 4) {
    agentX = 1.0; // Reset for second row
  }
  
  slide3.addShape(pres.shapes.RECTANGLE, {
    x: agentX, y: (idx < 4 ? 3.2 : 3.9), w: agentW, h: agentH,
    fill: { color: colors.iceBlue },
    line: { color: colors.accent, width: 1 }
  });
  
  slide3.addText(agent, {
    x: agentX, y: (idx < 4 ? 3.2 : 3.9), w: agentW, h: agentH,
    fontSize: 10, bold: true, color: colors.darkText,
    fontFace: "Calibri", align: "center", valign: "middle", margin: 0
  });
  
  agentX += 1.1;
});

// Sub-agents layer
slide3.addText("50+ Specialized Sub-Agents", {
  x: 0.5, y: 4.8, w: 9, h: 0.3,
  fontSize: typography.captionSize, color: colors.mutedText,
  fontFace: "Calibri", align: "center", italic: true, margin: 0
});

// ============================================================================
// SLIDE 4: PLATFORM AGENTS
// ============================================================================

const slide4 = addContentSlide(pres, "11 Platform Agents");

const agentData = [
  { name: "Quality", role: "Data observability & anomaly detection", type: "LG" },
  { name: "Policy", role: "Governance compliance & enforcement", type: "LG" },
  { name: "Access", role: "Identity & JIT provisioning", type: "LG" },
  { name: "Evidence", role: "Research lifecycle & regulatory evidence", type: "LG" },
  { name: "Search", role: "Triple-path discovery (keyword + vector + graph)", type: "HS" },
  { name: "Insights", role: "Business analytics & what-if simulation", type: "HS" }
];

let tableData = [
  [
    { text: "Agent", options: { bold: true, color: colors.white, fill: { color: colors.darkNavy } } },
    { text: "Role", options: { bold: true, color: colors.white, fill: { color: colors.darkNavy } } },
    { text: "Type", options: { bold: true, color: colors.white, fill: { color: colors.darkNavy } } }
  ]
];

agentData.forEach((agent, idx) => {
  const bgColor = idx % 2 === 0 ? colors.lightGray : colors.white;
  tableData.push([
    { text: agent.name, options: { fill: { color: bgColor }, bold: true } },
    { text: agent.role, options: { fill: { color: bgColor } } },
    { text: agent.type === "LG" ? "LangGraph" : "Headless", 
      options: { 
        fill: { color: bgColor },
        bold: true,
        color: agent.type === "LG" ? colors.accent : colors.darkText
      } 
    }
  ]);
});

slide4.addTable(tableData, {
  x: 0.5, y: 1.0, w: 9, h: 4.2,
  border: { pt: 1, color: colors.iceBlue },
  colW: [2, 5.5, 1.5],
  fontSize: typography.bodySize - 1,
  fontFace: "Calibri"
});

slide4.addText("LG = LangGraph  |  HS = Headless Orchestrator", {
  x: 0.5, y: 5.3, w: 9, h: 0.2,
  fontSize: 10, color: colors.mutedText, align: "right", italic: true, margin: 0
});

// ============================================================================
// SLIDE 5: AGENT EXECUTION PATTERNS
// ============================================================================

const slide5 = addContentSlide(pres, "3 Execution Patterns");

const patterns = [
  {
    title: "LangGraph\nStateful",
    desc: "Complex multi-turn\nworkflows with\ncheckpointing",
    examples: "Quality, Policy,\nAccess, Evidence",
    x: 0.7
  },
  {
    title: "Headless\nOrchestrator",
    desc: "Fast parallel\ndispatch (<500ms)\nwith aggregation",
    examples: "Search, Insights,\nKPI, Marketplace",
    x: 3.5
  },
  {
    title: "Conversational\nUI-Integrated",
    desc: "Interactive streaming\nwith real-time\nuser feedback",
    examples: "Evidence Chat,\nResearch Lab",
    x: 6.3
  }
];

patterns.forEach((p) => {
  // Card background
  slide5.addShape(pres.shapes.RECTANGLE, {
    x: p.x, y: 1.1, w: 2.5, h: 4,
    fill: { color: colors.lightGray },
    line: { color: colors.iceBlue, width: 2 },
    shadow: shadowEffect
  });
  
  // Accent top bar
  slide5.addShape(pres.shapes.RECTANGLE, {
    x: p.x, y: 1.1, w: 2.5, h: 0.35,
    fill: { color: colors.accent },
    line: { type: "none" }
  });
  
  // Title
  slide5.addText(p.title, {
    x: p.x + 0.1, y: 1.15, w: 2.3, h: 0.5,
    fontSize: 13, bold: true, color: colors.white,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  // Description
  slide5.addText(p.desc, {
    x: p.x + 0.15, y: 1.8, w: 2.2, h: 1.3,
    fontSize: 11, color: colors.darkText,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  // Examples header
  slide5.addText("Examples:", {
    x: p.x + 0.15, y: 3.2, w: 2.2, h: 0.3,
    fontSize: 10, bold: true, color: colors.mutedText,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  // Examples
  slide5.addText(p.examples, {
    x: p.x + 0.15, y: 3.6, w: 2.2, h: 1.3,
    fontSize: 10, color: colors.darkText,
    fontFace: "Calibri", align: "center", valign: "top", margin: 0
  });
});

// ============================================================================
// SLIDE 6: QUALITY AGENT DOMAIN
// ============================================================================

const slide6 = addContentSlide(pres, "Quality Agent (Data Observability)");

const qualitySubAgents = [
  { name: "Watchman", role: "Pipeline health checks", icon: "👁" },
  { name: "Auditor", role: "Business rules enforcement", icon: "✓" },
  { name: "Investigator", role: "Anomaly detection", icon: "🔍" },
  { name: "Diagnostician", role: "Root cause analysis", icon: "🔧" },
  { name: "Governor", role: "Dashboard synthesis", icon: "📊" }
];

let yPos = 1.1;
qualitySubAgents.forEach((agent) => {
  // Icon circle
  slide6.addShape(pres.shapes.OVAL, {
    x: 0.7, y: yPos, w: 0.4, h: 0.4,
    fill: { color: colors.iceBlue },
    line: { type: "none" }
  });
  
  slide6.addText(agent.icon, {
    x: 0.7, y: yPos, w: 0.4, h: 0.4,
    fontSize: 18, align: "center", valign: "middle", margin: 0
  });
  
  // Name & role
  slide6.addText([
    { text: agent.name, options: { bold: true, fontSize: 13, breakLine: true } },
    { text: agent.role, options: { fontSize: 11, color: colors.mutedText } }
  ], {
    x: 1.3, y: yPos, w: 7.5, h: 0.4,
    fontFace: "Calibri", align: "left", valign: "middle", margin: 0
  });
  
  yPos += 0.65;
});

// ============================================================================
// SLIDE 7: EVIDENCE AGENT DOMAIN
// ============================================================================

const slide7 = addContentSlide(pres, "Evidence Agent (Research Lifecycle)");

const evidenceSubAgents = [
  { name: "Researcher", role: "Discovery Lab autonomous missions" },
  { name: "Designer", role: "PICO definition & study path routing" },
  { name: "Analyst", role: "Statistical workflows (PSM, IPTW)" },
  { name: "Supervisor", role: "Feasibility gate & protocol locking" },
  { name: "Scribe", role: "CSR drafts & regulatory synthesis" }
];

yPos = 1.1;
evidenceSubAgents.forEach((agent, idx) => {
  // Color alternating backgrounds
  const bgColor = idx % 2 === 0 ? colors.lightGray : colors.white;
  
  slide7.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: yPos, w: 8.6, h: 0.5,
    fill: { color: bgColor },
    line: { type: "none" }
  });
  
  // Left accent bar
  slide7.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: yPos, w: 0.05, h: 0.5,
    fill: { color: colors.accent },
    line: { type: "none" }
  });
  
  // Name
  slide7.addText(agent.name, {
    x: 0.9, y: yPos + 0.05, w: 2.2, h: 0.2,
    fontSize: 12, bold: true, color: colors.darkText,
    fontFace: "Calibri", align: "left", margin: 0
  });
  
  // Role
  slide7.addText(agent.role, {
    x: 0.9, y: yPos + 0.25, w: 7.4, h: 0.2,
    fontSize: 11, color: colors.mutedText,
    fontFace: "Calibri", align: "left", margin: 0
  });
  
  yPos += 0.65;
});

// ============================================================================
// SLIDE 8: SEMANTIC AGENT (Infrastructure Lead)
// ============================================================================

const slide8 = addContentSlide(pres, "Semantic Agent (Infrastructure Lead)");

const semanticSubAgents = [
  "Gatekeeper – Request validation & risk scoring",
  "Modeling Agent – Schema orchestration & entity mapping",
  "Interviewer Agent – Socratic Q&A & requirements",
  "Retrieval Agent – Vector search & context injection",
  "Annotation Agent – Glossary mapping & tagging"
];

slide8.addText("Key Responsibilities:", {
  x: 0.7, y: 1.1, w: 8.6, h: 0.3,
  fontSize: typography.sectionSize, bold: true, color: colors.darkText,
  fontFace: "Calibri", margin: 0
});

slide8.addText(
  "Unified cognitive substrate • EASL orchestration • Regulatory memory management",
  {
    x: 0.7, y: 1.45, w: 8.6, h: 0.3,
    fontSize: 12, color: colors.mutedText, italic: true,
    fontFace: "Calibri", margin: 0
  }
);

slide8.addText("Sub-Agents:", {
  x: 0.7, y: 1.95, w: 8.6, h: 0.25,
  fontSize: typography.sectionSize, bold: true, color: colors.darkText,
  fontFace: "Calibri", margin: 0
});

yPos = 2.35;
semanticSubAgents.forEach((agent) => {
  slide8.addText([
    { text: "▸ ", options: { color: colors.accent, bold: true } },
    { text: agent }
  ], {
    x: 0.9, y: yPos, w: 8.4, h: 0.35,
    fontSize: 12, color: colors.darkText,
    fontFace: "Calibri", align: "left", margin: 0
  });
  yPos += 0.45;
});

// ============================================================================
// SLIDE 9: ABSTRACT ORCHESTRATOR LIFECYCLE
// ============================================================================

const slide9 = addContentSlide(pres, "Unified Execution Lifecycle");

const lifecycleSteps = [
  { label: "beforeRun", desc: "Guardrails, PII scan, budget check", color: colors.iceBlue },
  { label: "performWork", desc: "Agent-specific implementation", color: colors.accent },
  { label: "afterRun", desc: "Telemetry, synthesis, audit logging", color: colors.iceBlue }
];

let stepX = 1.0;
lifecycleSteps.forEach((step, idx) => {
  // Step box
  slide9.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: stepX, y: 1.5, w: 2.5, h: 1.2,
    fill: { color: step.color }, rectRadius: 0.1,
    line: { color: colors.darkNavy, width: 1 }
  });
  
  // Label
  slide9.addText(step.label, {
    x: stepX, y: 1.65, w: 2.5, h: 0.35,
    fontSize: 13, bold: true, color: colors.darkText,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  // Description
  slide9.addText(step.desc, {
    x: stepX + 0.15, y: 2.05, w: 2.2, h: 0.6,
    fontSize: 11, color: colors.darkText,
    fontFace: "Calibri", align: "center", valign: "middle", margin: 0
  });
  
  // Arrow to next (except last)
  if (idx < lifecycleSteps.length - 1) {
    slide9.addShape(pres.shapes.LINE, {
      x: stepX + 2.65, y: 2.1, w: 0.3, h: 0,
      line: { color: colors.mutedText, width: 2 }
    });
    
    // Arrow head
    slide9.addShape(pres.shapes.RECTANGLE, {
      x: stepX + 2.95, y: 2.05, w: 0.15, h: 0.1,
      fill: { color: colors.mutedText },
      line: { type: "none" }
    });
  }
  
  stepX += 2.9;
});

// Run context box
slide9.addShape(pres.shapes.RECTANGLE, {
  x: 0.7, y: 3.3, w: 8.6, h: 1.8,
  fill: { color: colors.lightGray },
  line: { color: colors.iceBlue, width: 1 }
});

slide9.addText("AgentRunContext (Immutable State Container)", {
  x: 0.9, y: 3.45, w: 8.2, h: 0.25,
  fontSize: 12, bold: true, color: colors.darkText,
  fontFace: "Calibri", margin: 0
});

slide9.addText([
  { text: "• Request ID & intent classification", options: { breakLine: true } },
  { text: "• Execution traces & governance decisions", options: { breakLine: true } },
  { text: "• Guardrail violations & security metadata", options: { breakLine: true } },
  { text: "• Timing metrics & observability context" }
], {
  x: 1.0, y: 3.8, w: 8, h: 1.2,
  fontSize: 11, color: colors.darkText,
  fontFace: "Calibri", align: "left", margin: 0
});

// ============================================================================
// SLIDE 10: SECURITY: NEXUS POLICY FRAMEWORK
// ============================================================================

const slide10 = addContentSlide(pres, "Security: Nexus Policy Framework");

const securityModes = [
  { mode: "FAST_DISCOVERY", latency: "200ms", level: "Fast" },
  { mode: "BALANCED", latency: "500ms", level: "Standard" },
  { mode: "ULTRA_SECURE", latency: "2000ms", level: "Secure" }
];

let secX = 1.0;
securityModes.forEach((sec, idx) => {
  const bgColor = idx === 0 ? colors.iceBlue : (idx === 1 ? colors.accent : colors.lightGray);
  const textColor = idx === 2 ? colors.darkText : colors.white;
  
  slide10.addShape(pres.shapes.RECTANGLE, {
    x: secX, y: 1.3, w: 2.6, h: 1.8,
    fill: { color: bgColor },
    line: { type: "none" },
    shadow: shadowEffect
  });
  
  slide10.addText(sec.mode, {
    x: secX + 0.1, y: 1.45, w: 2.4, h: 0.35,
    fontSize: 12, bold: true, color: textColor,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  slide10.addText(sec.latency, {
    x: secX + 0.1, y: 1.85, w: 2.4, h: 0.25,
    fontSize: 13, bold: true, color: textColor,
    fontFace: "Calibri", align: "center", margin: 0
  });
  
  slide10.addText(sec.level, {
    x: secX + 0.1, y: 2.2, w: 2.4, h: 0.8,
    fontSize: 11, color: textColor,
    fontFace: "Calibri", align: "center", valign: "middle", margin: 0
  });
  
  secX += 3.0;
});

// Guardrail rules
slide10.addText("Built-in Guardrail Rules:", {
  x: 0.7, y: 3.4, w: 8.6, h: 0.25,
  fontSize: typography.sectionSize, bold: true, color: colors.darkText,
  fontFace: "Calibri", margin: 0
});

const rules = [
  { name: "PII Shield", severity: "CRITICAL", action: "Block SSN, credit cards, MRN patterns" },
  { name: "Scope Boundary", severity: "WARNING", action: "Enforce agent domain limits" },
  { name: "Token Budget", severity: "INFO", action: "Prevent token consumption overruns" }
];

yPos = 3.85;
rules.forEach((rule) => {
  slide10.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: yPos, w: 8.6, h: 0.45,
    fill: { color: colors.lightGray },
    line: { type: "none" }
  });
  
  slide10.addText(rule.name, {
    x: 0.9, y: yPos + 0.05, w: 2.2, h: 0.2,
    fontSize: 11, bold: true, color: colors.darkText,
    fontFace: "Calibri", margin: 0
  });
  
  slide10.addText(`[${rule.severity}]`, {
    x: 3.3, y: yPos + 0.05, w: 1.8, h: 0.2,
    fontSize: 10, bold: true, color: colors.accent,
    fontFace: "Calibri", margin: 0
  });
  
  slide10.addText(rule.action, {
    x: 5.3, y: yPos + 0.05, w: 3.4, h: 0.35,
    fontSize: 10, color: colors.mutedText,
    fontFace: "Calibri", align: "left", margin: 0
  });
  
  yPos += 0.55;
});

// ============================================================================
// SLIDE 11: TECHNICAL DEBT & RECOMMENDATIONS
// ============================================================================

const slide11 = addContentSlide(pres, "Technical Debt & Roadmap");

slide11.addText("Priority Issues:", {
  x: 0.7, y: 1.1, w: 8.6, h: 0.25,
  fontSize: typography.sectionSize, bold: true, color: colors.darkText,
  fontFace: "Calibri", margin: 0
});

const issues = [
  { priority: "P0", issue: "platform-agents.ts God File (456 lines)", action: "Refactor into domain modules" },
  { priority: "P0", issue: "Marketplace Context (219 lines)", action: "Split into focused contexts" },
  { priority: "P1", issue: "Team Orchestrator", action: "Complete LangGraph migration" },
  { priority: "P1", issue: "Hardcoded Provider Config", action: "Implement strategy pattern + DI" }
];

yPos = 1.5;
issues.forEach((item) => {
  const priorityColor = item.priority === "P0" ? "FF6B6B" : "FFB84D";
  
  slide11.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: yPos, w: 8.6, h: 0.45,
    fill: { color: colors.lightGray },
    line: { type: "none" }
  });
  
  // Priority badge
  slide11.addShape(pres.shapes.OVAL, {
    x: 0.85, y: yPos + 0.1, w: 0.25, h: 0.25,
    fill: { color: priorityColor },
    line: { type: "none" }
  });
  
  slide11.addText(item.priority, {
    x: 0.85, y: yPos + 0.1, w: 0.25, h: 0.25,
    fontSize: 8, bold: true, color: colors.white,
    fontFace: "Calibri", align: "center", valign: "middle", margin: 0
  });
  
  // Issue
  slide11.addText(item.issue, {
    x: 1.2, y: yPos + 0.05, w: 4.2, h: 0.2,
    fontSize: 10, bold: true, color: colors.darkText,
    fontFace: "Calibri", margin: 0
  });
  
  // Action
  slide11.addText(item.action, {
    x: 5.6, y: yPos + 0.05, w: 3.7, h: 0.35,
    fontSize: 9, color: colors.mutedText, italic: true,
    fontFace: "Calibri", align: "right", margin: 0
  });
  
  yPos += 0.55;
});

// ============================================================================
// SLIDE 12: KEY INNOVATIONS
// ============================================================================

const slide12 = addContentSlide(pres, "Architectural Innovations");

const innovations = [
  {
    title: "Unified Lifecycle",
    desc: "AbstractOrchestrator enforces consistent middleware pipeline across all agents"
  },
  {
    title: "Immutable Context",
    desc: "Single AgentRunContext eliminates state drift between sub-agents"
  },
  {
    title: "Composable Middleware",
    desc: "Reusable guardrails, tracing, governance hooks without modifying agent logic"
  },
  {
    title: "Dual Patterns",
    desc: "Stateful LangGraph for complex workflows + headless for fast dispatch"
  }
];

yPos = 1.2;
innovations.forEach((innovation, idx) => {
  const bgColor = idx % 2 === 0 ? colors.iceBlue : colors.lightGray;
  
  slide12.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.7, y: yPos, w: 8.6, h: 0.8,
    fill: { color: bgColor }, rectRadius: 0.05,
    line: { type: "none" }
  });
  
  // Accent left bar
  slide12.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: yPos, w: 0.08, h: 0.8,
    fill: { color: colors.accent },
    line: { type: "none" }
  });
  
  slide12.addText(innovation.title, {
    x: 0.95, y: yPos + 0.08, w: 8, h: 0.2,
    fontSize: 12, bold: true, color: colors.darkText,
    fontFace: "Calibri", margin: 0
  });
  
  slide12.addText(innovation.desc, {
    x: 0.95, y: yPos + 0.32, w: 8, h: 0.4,
    fontSize: 11, color: colors.mutedText,
    fontFace: "Calibri", align: "left", margin: 0
  });
  
  yPos += 1.0;
});

// ============================================================================
// SLIDE 13: CONCLUSION
// ============================================================================

const slide13 = pres.addSlide();
slide13.background = { color: colors.darkNavy };

// Accent bar
slide13.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 0.08, h: 5.625,
  fill: { color: colors.accent },
  line: { type: "none" }
});

slide13.addText("Production-Grade Multiagent System", {
  x: 0.5, y: 1.2, w: 8.5, h: 0.5,
  fontSize: 36, bold: true, color: colors.white,
  fontFace: "Calibri", align: "left", margin: 0
});

const conclusions = [
  "✓ 11 platform agents + 50+ sub-agents with clear orchestration patterns",
  "✓ Stateful LangGraph workflows for complex research & governance",
  "✓ Headless orchestrators for fast asset discovery & insights",
  "✓ Security governance via Nexus policy framework (3 security modes)",
  "✓ Immutable context & middleware pipeline across all agents"
];

yPos = 2.0;
conclusions.forEach((conclusion) => {
  slide13.addText(conclusion, {
    x: 0.7, y: yPos, w: 8.8, h: 0.45,
    fontSize: 13, color: colors.iceBlue,
    fontFace: "Calibri", align: "left", margin: 0
  });
  yPos += 0.55;
});

slide13.addText("Next Steps: Resolve P0 technical debt • Complete Team Orchestrator LangGraph migration", {
  x: 0.7, y: 4.8, w: 8.8, h: 0.6,
  fontSize: 12, color: colors.accent, italic: true, bold: true,
  fontFace: "Calibri", align: "center", margin: 0
});

// ============================================================================
// SAVE PRESENTATION
// ============================================================================

pres.writeFile({ fileName: "HelixOS-Multiagent-Architecture.pptx" });
console.log("✅ Presentation created: HelixOS-Multiagent-Architecture.pptx");
