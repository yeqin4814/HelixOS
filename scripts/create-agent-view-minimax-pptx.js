#!/usr/bin/env node

const pptxgen = require('pptxgenjs');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'GitHub Copilot';
pptx.company = 'Helix OS';
pptx.subject = 'Minimax executive deck';
pptx.title = 'Helix OS Agentic Operations Review - Minimax';
pptx.lang = 'en-US';

const C = {
  navy: '0F172A',
  indigo: '1E1B4B',
  orange: 'F97316',
  cyan: '22D3EE',
  ink: 'E2E8F0',
  muted: '94A3B8',
  white: 'F8FAFC',
  slate: '142338',
  slate2: '1B1E4D',
  stroke: '2D3F62',
  okBg: '143D36',
  okText: 'BBF7D0',
  warnBg: '53370D',
  warnText: 'FDE68A',
};

function addAtmosphere(slide) {
  slide.background = { color: C.navy };
  slide.addShape(pptx.ShapeType.rect, {
    x: 8.8,
    y: -1.0,
    w: 6.2,
    h: 4.2,
    fill: { color: C.cyan, transparency: 90 },
    line: { color: C.cyan, transparency: 100 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: -1.8,
    y: 5.4,
    w: 7.6,
    h: 3.0,
    fill: { color: C.orange, transparency: 92 },
    line: { color: C.orange, transparency: 100 },
  });
}

function sectionHeader(slide, overline, title) {
  slide.addText(overline, {
    x: 0.58,
    y: 0.32,
    w: 7.2,
    h: 0.2,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 10,
    color: C.cyan,
    charSpacing: 1.8,
    margin: 0,
  });
  slide.addText(title, {
    x: 0.58,
    y: 0.58,
    w: 12.0,
    h: 0.66,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 30,
    color: C.white,
    fit: 'shrink',
    margin: 0,
  });
}

function panel(slide, x, y, w, h, borderColor = C.stroke, fillColor = C.slate) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.07,
    fill: { color: fillColor, transparency: 10 },
    line: { color: borderColor, pt: 1 },
  });
}

function pill(slide, x, y, text, kind) {
  const bg = kind === 'ok' ? C.okBg : C.warnBg;
  const fg = kind === 'ok' ? C.okText : C.warnText;
  const w = 1.9;
  panel(slide, x, y, w, 0.28, bg, bg);
  slide.addText(text, {
    x: x + 0.04,
    y: y + 0.06,
    w: w - 0.08,
    h: 0.15,
    fontFace: 'Segoe UI',
    bold: true,
    fontSize: 8.4,
    color: fg,
    align: 'center',
    margin: 0,
    fit: 'shrink',
  });
}

function writeTitleBody(slide, x, y, w, title, body, bodySize = 10.7) {
  slide.addText(title, {
    x,
    y,
    w,
    h: 0.22,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 14,
    color: C.white,
    margin: 0,
  });
  slide.addText(body, {
    x,
    y: y + 0.28,
    w,
    h: 1.8,
    fontFace: 'Segoe UI',
    fontSize: bodySize,
    color: C.ink,
    margin: 0,
    valign: 'top',
    fit: 'shrink',
  });
}

// Slide 1
{
  const s = pptx.addSlide();
  addAtmosphere(s);

  s.addText('EXECUTIVE ARCHITECTURE READOUT', {
    x: 0.58,
    y: 0.5,
    w: 5.8,
    h: 0.2,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 11,
    color: C.cyan,
    charSpacing: 1.8,
    margin: 0,
  });
  s.addText('Helix OS Agentic Operations Review', {
    x: 0.58,
    y: 0.96,
    w: 9.9,
    h: 0.9,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 47,
    color: C.white,
    margin: 0,
    fit: 'shrink',
  });
  s.addText(
    'Code-grounded assessment of KPI, Access, Policy, and Quality agents translated into an executive operating model where autonomy scales under deterministic guardrails.',
    {
      x: 0.58,
      y: 2.12,
      w: 10.2,
      h: 0.88,
      fontFace: 'Segoe UI',
      fontSize: 15,
      color: C.muted,
      margin: 0,
      valign: 'top',
    }
  );

  const tags = [
    'Life Sciences AI',
    'Policy-as-Code Guardrails',
    'Human Approval Gates',
    'Traceable Audit Chain',
  ];
  let x = 0.58;
  tags.forEach((t, i) => {
    const w = i === 1 ? 2.35 : i === 3 ? 2.04 : 1.56;
    panel(s, x, 3.25, w, 0.34, C.orange, '522B13');
    s.addText(t, {
      x: x + 0.08,
      y: 3.33,
      w: w - 0.16,
      h: 0.15,
      fontFace: 'Segoe UI',
      fontSize: 9,
      bold: true,
      color: 'FED7AA',
      align: 'center',
      fit: 'shrink',
      margin: 0,
    });
    x += w + 0.12;
  });

  panel(s, 0.58, 4.05, 12.1, 2.25, C.cyan, C.slate2);
  s.addText('Operating Thesis', {
    x: 0.78,
    y: 4.25,
    w: 2.6,
    h: 0.2,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 10.5,
    color: C.cyan,
    margin: 0,
  });
  s.addText(
    'Human leadership remains final authority; agents compress cycle time and surface only high-value exceptions.',
    {
      x: 0.78,
      y: 4.55,
      w: 11.7,
      h: 0.5,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 20,
      color: C.white,
      margin: 0,
      fit: 'shrink',
    }
  );
  s.addText(
    'Quality is already graph-hardened; Access, Policy, and KPI are transitioning. The near-term objective is convergence to one trusted enterprise control posture.',
    {
      x: 0.78,
      y: 5.26,
      w: 11.7,
      h: 0.75,
      fontFace: 'Segoe UI',
      fontSize: 12,
      color: C.ink,
      margin: 0,
    }
  );
}

// Slide 2
{
  const s = pptx.addSlide();
  addAtmosphere(s);
  sectionHeader(s, '1. THE AGENT FRAMEWORK (THE BLUEPRINT)', 'From Manual Operations to Outcome-Centric Agent Fleet');

  const cards = [
    {
      name: 'Quality Agent',
      status: ['Live Graph Orchestration', 'ok'],
      text: 'Core responsibility: Continuous quality assurance, anomaly detection, and remediation synthesis.\n\nPrimary sub-agents/tools: Watchman, Auditor, Investigator, Diagnostician, Governor\n\nBusiness outcome: Earlier signal detection and faster quality decisions.',
    },
    {
      name: 'Access Agent',
      status: ['Top-Level Stub, Graph Available', 'warn'],
      text: 'Core responsibility: Risk-aware access evaluation for sensitive assets and user roles.\n\nPrimary sub-agents/tools: Gatekeeper, Provisioner, Reviewer\n\nBusiness outcome: Deterministic approve/review/reject path replaces manual triage.',
    },
    {
      name: 'Policy Agent',
      status: ['Top-Level Stub, Graph Available', 'warn'],
      text: 'Core responsibility: Policy lifecycle supervision, compliance monitoring, and enforcement logic.\n\nPrimary sub-agents/tools: Sentinel, Enforcer, Codifier\n\nBusiness outcome: Policy intent becomes scalable executable control.',
    },
    {
      name: 'KPI Agent',
      status: ['Top-Level Stub, Graph Available', 'warn'],
      text: 'Core responsibility: Metric retrieval, trend synthesis, and alerting intelligence.\n\nPrimary sub-agents/tools: Calculator, Forecaster, Alerter\n\nBusiness outcome: Executives receive faster insight narratives.',
    },
  ];

  const w = 3.04;
  const h = 4.98;
  cards.forEach((c, i) => {
    const x = 0.58 + i * 3.18;
    panel(s, x, 1.3, w, h, C.stroke, i % 2 ? C.slate2 : C.slate);
    writeTitleBody(s, x + 0.16, 1.5, w - 0.32, c.name, c.text, 10.1);
    pill(s, x + 0.16, 1.78, c.status[0], c.status[1]);
  });
}

// Slide 3
{
  const s = pptx.addSlide();
  addAtmosphere(s);
  sectionHeader(s, '2. THE INFORMATION FLOW (THE ENGINE)', 'How Context Becomes Unified Operational Truth');

  panel(s, 0.58, 1.28, 8.32, 5.08, C.cyan, C.slate);
  s.addText('Step-by-Step Lifecycle', {
    x: 0.76,
    y: 1.48,
    w: 3.5,
    h: 0.2,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 14,
    color: C.white,
    margin: 0,
  });

  const steps = [
    'Intake + identity gate: auth role and payload checks before orchestration.',
    'Run-context creation: request id, traces, guardrail state, and result envelope.',
    'Policy-aware routing: classify intent, then dispatch specialist flows in parallel.',
    'Evidence synthesis: merge outputs into one recommendation with confidence framing.',
    'Unified handoff: return response and persist audit artifacts and telemetry.',
  ];

  steps.forEach((t, i) => {
    const y = 1.92 + i * 0.86;
    panel(s, 0.78, y, 7.94, 0.52, C.stroke, '10273D');
    s.addShape(pptx.ShapeType.ellipse, {
      x: 0.87,
      y: y + 0.09,
      w: 0.31,
      h: 0.31,
      fill: { color: '1B4B60' },
      line: { color: C.cyan, pt: 1 },
    });
    s.addText(String(i + 1), {
      x: 0.87,
      y: y + 0.168,
      w: 0.31,
      h: 0.12,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 9.6,
      color: 'D8F8FF',
      align: 'center',
      margin: 0,
    });
    s.addText(t, {
      x: 1.28,
      y: y + 0.16,
      w: 7.3,
      h: 0.2,
      fontFace: 'Segoe UI',
      fontSize: 10.5,
      color: C.ink,
      margin: 0,
      fit: 'shrink',
    });
  });

  panel(s, 9.04, 1.28, 3.64, 5.08, C.orange, C.slate2);
  s.addText('Deterministic Guardrails', {
    x: 9.24,
    y: 1.48,
    w: 3.24,
    h: 0.2,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 14,
    color: C.white,
    margin: 0,
  });
  s.addText(
    '• PII Shield blocks sensitive patterns before model execution.\n\n• Token Budget warns on oversized prompts.\n\n• Governance Gate enforces approval-required state for high-risk actions.\n\n• Structured fallbacks preserve safe behavior on inference errors.\n\n• Tamper-evident audit chaining and Langfuse scoring preserve trust.',
    {
      x: 9.24,
      y: 1.86,
      w: 3.24,
      h: 4.3,
      fontFace: 'Segoe UI',
      fontSize: 10.4,
      color: C.ink,
      margin: 0,
      fit: 'shrink',
      valign: 'top',
    }
  );
}

// Slide 4
{
  const s = pptx.addSlide();
  addAtmosphere(s);
  sectionHeader(s, '3. USER INTERACTION MODEL (THE EXPERIENCE)', 'Human as Orchestrator, Agents as Executors');

  panel(s, 0.58, 1.28, 8.15, 5.08, C.stroke, C.slate);
  s.addText('Day-in-the-Life Operating Stream', {
    x: 0.76,
    y: 1.48,
    w: 4.2,
    h: 0.2,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 14,
    color: C.white,
    margin: 0,
  });

  const moments = [
    ['08:30 Strategy Prompt', 'Leader submits intent in natural language against business objectives.'],
    ['08:31 Agent Autonomy', 'Specialist agents classify, gather evidence, and synthesize recommendations.'],
    ['08:33 Exception Routing', 'Only uncertain or out-of-policy decisions are surfaced for review.'],
    ['08:35 Approval Gate', 'Human approves, defers, or rejects high-impact actions with full trace context.'],
    ['08:40 Continuous Learning', 'Telemetry and audit streams update policy posture and scorecards.'],
  ];

  moments.forEach((m, i) => {
    const y = 1.86 + i * 0.86;
    panel(s, 0.78, y, 7.75, 0.58, C.stroke, '10273D');
    s.addText(m[0], {
      x: 0.96,
      y: y + 0.1,
      w: 2.2,
      h: 0.14,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 9.2,
      color: C.cyan,
      margin: 0,
      fit: 'shrink',
    });
    s.addText(m[1], {
      x: 3.14,
      y: y + 0.11,
      w: 5.2,
      h: 0.2,
      fontFace: 'Segoe UI',
      fontSize: 10.4,
      color: C.ink,
      margin: 0,
      fit: 'shrink',
    });
  });

  panel(s, 9.0, 1.28, 3.68, 2.45, C.cyan, C.slate2);
  writeTitleBody(
    s,
    9.2,
    1.48,
    3.28,
    'Interaction Contract',
    'Human owns: strategy, exception adjudication, policy boundary changes.\n\nAgents own: classification, evidence gathering, deterministic scoring, draft recommendation.\n\nSystem owns: traceability, escalation routing, immutable audit memory.',
    10.2
  );

  panel(s, 9.0, 3.91, 3.68, 2.45, C.orange, C.slate);
  writeTitleBody(
    s,
    9.2,
    4.11,
    3.28,
    'Executive Priority',
    'Promote Access, Policy, and KPI top-level orchestrators from migration stubs to graph-native runtime to match Quality and deliver consistent enterprise autonomy.',
    10.8
  );
}

const outFile = '/Users/qin.ye/Desktop/Agent-view-minimax.pptx';
pptx.writeFile({ fileName: outFile });
console.log(`Created ${outFile}`);
