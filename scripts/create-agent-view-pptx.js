#!/usr/bin/env node

const pptxgen = require('pptxgenjs');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'GitHub Copilot';
pptx.company = 'Helix OS';
pptx.subject = 'Agent Framework Executive Review';
pptx.title = 'Helix OS Agent View';
pptx.lang = 'en-US';

const C = {
  navy: '0F172A',
  indigo: '1E1B4B',
  orange: 'F97316',
  cyan: '22D3EE',
  ink: 'E2E8F0',
  muted: '94A3B8',
  white: 'F8FAFC',
  card: '13233B',
  cardAlt: '1B1E4D',
  okBg: '153E37',
  okText: 'BBF7D0',
  warnBg: '5A3A0A',
  warnText: 'FDE68A',
  line: '2A3A58',
};

function addBackdrop(slide) {
  slide.background = { color: C.navy };
  slide.addShape(pptx.ShapeType.rect, {
    x: 8.9,
    y: -0.9,
    w: 5.1,
    h: 3.9,
    fill: { color: C.cyan, transparency: 88 },
    line: { color: C.cyan, transparency: 100 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: -1.4,
    y: 5.5,
    w: 6.6,
    h: 3.1,
    fill: { color: C.orange, transparency: 90 },
    line: { color: C.orange, transparency: 100 },
  });
}

function addSectionHeader(slide, label, title) {
  slide.addText(label, {
    x: 0.6,
    y: 0.35,
    w: 7.5,
    h: 0.2,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 11,
    color: C.cyan,
    charSpacing: 1.8,
    margin: 0,
  });
  slide.addText(title, {
    x: 0.6,
    y: 0.63,
    w: 11.9,
    h: 0.62,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 31,
    color: C.white,
    margin: 0,
    fit: 'shrink',
  });
}

function addCard(slide, x, y, w, h, opts) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.07,
    fill: { color: opts.bg || C.card, transparency: 15 },
    line: { color: opts.border || C.line, pt: 1 },
  });
  if (opts.kicker) {
    slide.addText(opts.kicker, {
      x: x + 0.16,
      y: y + 0.13,
      w: w - 0.32,
      h: 0.18,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 10,
      color: opts.kickerColor || C.cyan,
      margin: 0,
    });
  }
  if (opts.title) {
    slide.addText(opts.title, {
      x: x + 0.16,
      y: y + (opts.kicker ? 0.34 : 0.14),
      w: w - 0.32,
      h: 0.24,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 14,
      color: C.white,
      margin: 0,
      fit: 'shrink',
    });
  }
  if (opts.body) {
    slide.addText(opts.body, {
      x: x + 0.16,
      y: y + (opts.kicker ? 0.62 : 0.44),
      w: w - 0.32,
      h: h - (opts.kicker ? 0.74 : 0.56),
      fontFace: 'Segoe UI',
      fontSize: 11,
      color: C.ink,
      valign: 'top',
      fit: 'shrink',
      margin: 0,
    });
  }
}

function addStatusPill(slide, x, y, text, kind) {
  const bg = kind === 'ok' ? C.okBg : C.warnBg;
  const fg = kind === 'ok' ? C.okText : C.warnText;
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w: 1.7,
    h: 0.27,
    rectRadius: 0.12,
    fill: { color: bg },
    line: { color: bg, transparency: 100 },
  });
  slide.addText(text, {
    x: x + 0.08,
    y: y + 0.05,
    w: 1.54,
    h: 0.16,
    fontFace: 'Segoe UI',
    bold: true,
    fontSize: 8.5,
    color: fg,
    align: 'center',
    margin: 0,
  });
}

// Slide 1: Title
{
  const s = pptx.addSlide();
  addBackdrop(s);

  s.addText('EXECUTIVE ARCHITECTURE READOUT', {
    x: 0.62,
    y: 0.5,
    w: 5.5,
    h: 0.22,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 11,
    color: C.cyan,
    charSpacing: 1.7,
    margin: 0,
  });

  s.addText('Helix OS Agentic Operations Review', {
    x: 0.62,
    y: 1.02,
    w: 9.8,
    h: 0.92,
    fontFace: 'Avenir Next',
    bold: true,
    fontSize: 48,
    color: C.white,
    valign: 'mid',
    margin: 0,
    fit: 'shrink',
  });

  s.addText(
    'Code-grounded assessment of KPI, Access, Policy, and Quality agents translated into a practical executive operating model with explicit governance controls.',
    {
      x: 0.62,
      y: 2.22,
      w: 10.2,
      h: 0.88,
      fontFace: 'Segoe UI',
      fontSize: 16,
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
  let x = 0.62;
  tags.forEach((t, i) => {
    const w = i === 1 ? 2.34 : i === 3 ? 2.05 : 1.58;
    s.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 3.38,
      w,
      h: 0.34,
      rectRadius: 0.12,
      fill: { color: '572B11', transparency: 32 },
      line: { color: C.orange, pt: 1 },
    });
    s.addText(t, {
      x: x + 0.08,
      y: 3.46,
      w: w - 0.16,
      h: 0.15,
      fontFace: 'Segoe UI',
      fontSize: 9,
      bold: true,
      color: 'FED7AA',
      align: 'center',
      margin: 0,
      fit: 'shrink',
    });
    x += w + 0.12;
  });

  addCard(s, 0.62, 4.2, 12.0, 2.4, {
    kicker: 'Operating Thesis',
    title: 'Human leadership remains final authority; agents compress cycle time and surface only high-value exceptions.',
    body: 'This review highlights uneven maturity across agents today (Quality live graph orchestration; Access/Policy/KPI transitioning) and maps a path to consistent enterprise-grade autonomy.',
    border: C.cyan,
    bg: C.cardAlt,
  });
}

// Slide 2: Framework
{
  const s = pptx.addSlide();
  addBackdrop(s);
  addSectionHeader(s, '1. THE AGENT FRAMEWORK (THE BLUEPRINT)', 'From Manual Operations to Outcome-Centric Agent Fleet');

  const y = 1.32;
  const w = 3.05;
  const h = 4.95;
  const gap = 0.18;

  const cards = [
    {
      agent: 'Quality Agent',
      status: ['Live Graph Orchestration', 'ok'],
      core: 'Continuous quality assurance, anomaly detection, and remediation synthesis.',
      tools: 'Watchman, Auditor, Investigator, Diagnostician, Governor',
      outcome: 'Earlier signal detection and faster quality decisions.',
    },
    {
      agent: 'Access Agent',
      status: ['Top-Level Stub, Graph Available', 'warn'],
      core: 'Risk-aware access evaluation for sensitive assets and user roles.',
      tools: 'Gatekeeper, Provisioner, Reviewer',
      outcome: 'Deterministic approve/review/reject path replaces manual triage.',
    },
    {
      agent: 'Policy Agent',
      status: ['Top-Level Stub, Graph Available', 'warn'],
      core: 'Policy lifecycle supervision, compliance monitoring, and enforcement logic.',
      tools: 'Sentinel, Enforcer, Codifier',
      outcome: 'Policy intent becomes scalable executable control.',
    },
    {
      agent: 'KPI Agent',
      status: ['Top-Level Stub, Graph Available', 'warn'],
      core: 'Metric retrieval, trend synthesis, and alerting intelligence.',
      tools: 'Calculator, Forecaster, Alerter',
      outcome: 'Executives receive faster insight narratives.',
    },
  ];

  cards.forEach((c, i) => {
    const x = 0.62 + i * (w + gap);
    addCard(s, x, y, w, h, {
      title: c.agent,
      body:
        `Core responsibility: ${c.core}\n\nPrimary sub-agents/tools: ${c.tools}\n\nBusiness outcome: ${c.outcome}`,
      border: C.line,
      bg: i % 2 ? C.cardAlt : C.card,
    });
    addStatusPill(s, x + 0.15, y + 0.47, c.status[0], c.status[1]);
  });
}

// Slide 3: Information Flow
{
  const s = pptx.addSlide();
  addBackdrop(s);
  addSectionHeader(s, '2. THE INFORMATION FLOW (THE ENGINE)', 'How Context Becomes Unified Operational Truth');

  addCard(s, 0.62, 1.33, 8.25, 5.05, {
    title: 'Step-by-Step Lifecycle',
    body: '',
    border: C.cyan,
    bg: C.card,
  });

  const steps = [
    'Intake + identity gate: auth role and payload checks before orchestration.',
    'Run-context creation: request id, traces, guardrail state, and result envelope.',
    'Policy-aware routing: classify intent, then dispatch specialist flows in parallel.',
    'Evidence synthesis: merge outputs into one recommendation with confidence framing.',
    'Unified handoff: return response and persist audit artifacts and telemetry.',
  ];

  steps.forEach((txt, idx) => {
    const baseY = 1.9 + idx * 0.88;
    s.addShape(pptx.ShapeType.ellipse, {
      x: 0.92,
      y: baseY,
      w: 0.34,
      h: 0.34,
      fill: { color: '14435D' },
      line: { color: C.cyan, pt: 1 },
    });
    s.addText(String(idx + 1), {
      x: 0.92,
      y: baseY + 0.085,
      w: 0.34,
      h: 0.14,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 10,
      color: 'D2F7FF',
      align: 'center',
      margin: 0,
    });
    s.addShape(pptx.ShapeType.roundRect, {
      x: 1.38,
      y: baseY - 0.03,
      w: 7.25,
      h: 0.46,
      rectRadius: 0.06,
      fill: { color: '10263A', transparency: 15 },
      line: { color: C.line, pt: 1 },
    });
    s.addText(txt, {
      x: 1.53,
      y: baseY + 0.08,
      w: 6.95,
      h: 0.24,
      fontFace: 'Segoe UI',
      fontSize: 10.5,
      color: C.ink,
      margin: 0,
      fit: 'shrink',
    });
  });

  addCard(s, 9.05, 1.33, 3.57, 5.05, {
    title: 'Deterministic Guardrails',
    body:
      '• PII Shield blocks sensitive patterns before model execution.\n\n• Token Budget warns on oversized prompts.\n\n• Governance Gate enforces approval-required state for high-risk actions.\n\n• Structured fallbacks preserve safe behavior on inference errors.\n\n• Tamper-evident audit chaining and Langfuse scoring preserve trust.',
    border: C.orange,
    bg: C.cardAlt,
  });
}

// Slide 4: User Interaction
{
  const s = pptx.addSlide();
  addBackdrop(s);
  addSectionHeader(s, '3. USER INTERACTION MODEL (THE EXPERIENCE)', 'Human as Orchestrator, Agents as Executors');

  addCard(s, 0.62, 1.28, 8.1, 5.1, {
    title: 'Day-in-the-Life Operating Stream',
    body: '',
    border: C.line,
    bg: C.card,
  });

  const moments = [
    ['08:30 Strategy Prompt', 'Leader submits intent in natural language against business objectives.'],
    ['08:31 Agent Autonomy', 'Specialist agents classify, gather evidence, and synthesize recommendations.'],
    ['08:33 Exception Routing', 'Only uncertain or out-of-policy decisions are surfaced for review.'],
    ['08:35 Approval Gate', 'Human approves, defers, or rejects high-impact actions with full trace context.'],
    ['08:40 Continuous Learning', 'Telemetry and audit streams update policy posture and scorecards.'],
  ];

  moments.forEach((m, idx) => {
    const my = 1.84 + idx * 0.88;
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.93,
      y: my,
      w: 7.56,
      h: 0.62,
      rectRadius: 0.06,
      fill: { color: '0F2942', transparency: 12 },
      line: { color: C.line, pt: 1 },
    });
    s.addText(m[0], {
      x: 1.08,
      y: my + 0.11,
      w: 1.9,
      h: 0.17,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 9,
      color: C.cyan,
      margin: 0,
      fit: 'shrink',
    });
    s.addText(m[1], {
      x: 3.0,
      y: my + 0.11,
      w: 5.25,
      h: 0.2,
      fontFace: 'Segoe UI',
      fontSize: 10.5,
      color: C.ink,
      margin: 0,
      fit: 'shrink',
    });
  });

  addCard(s, 9.0, 1.28, 3.62, 2.55, {
    title: 'Interaction Contract',
    body:
      'Human owns: strategy, exception adjudication, policy boundary changes.\n\nAgents own: classification, evidence gathering, deterministic scoring, draft recommendation.\n\nSystem owns: traceability, escalation routing, immutable audit memory.',
    border: C.cyan,
    bg: C.cardAlt,
  });

  addCard(s, 9.0, 4.0, 3.62, 2.38, {
    title: 'Executive Priority',
    body:
      'Promote Access, Policy, and KPI top-level orchestrators from migration stubs to graph-native runtime to match Quality and deliver consistent enterprise autonomy.',
    border: C.orange,
    bg: C.card,
  });
}

// Slide 5: Quality Agent Deep Dive
{
  const s = pptx.addSlide();
  addBackdrop(s);
  addSectionHeader(s, 'QUALITY AGENT DEEP DIVE', 'Fit-for-Purpose Assessment with Deterministic Evaluation and Trust Reasoning');

  addCard(s, 0.62, 1.25, 4.0, 5.1, {
    title: '1) Agent Framework',
    body:
      'Goal: business-centric fit-for-purpose quality assessment at scale.\n\n' +
      'Deterministic layer:\n' +
      '• Rule conformance and critical check pass-rate\n' +
      '• Metadata integrity and lineage completeness\n' +
      '• Domain-fit and intended-use coverage\n\n' +
      'LLM reasoning layer:\n' +
      '• Explains ambiguous quality signals\n' +
      '• Produces narrative trust rationale\n' +
      '• Recommends remediation priority.',
    border: C.cyan,
    bg: C.card,
  });

  addCard(s, 4.82, 1.25, 4.0, 5.1, {
    title: '2) Process Flow',
    body: '',
    border: C.line,
    bg: C.cardAlt,
  });

  const flowSteps = [
    'Ingest: profile dataset and intended business question.',
    'Evaluate: run deterministic checks and weighted scoring.',
    'Reason: LLM explains trust drivers and edge cases.',
    'Assess Risk: classify release risk (low / medium / high).',
    'Decide: approve, conditional approve, or remediate.',
  ];

  flowSteps.forEach((step, idx) => {
    const fy = 1.8 + idx * 0.9;
    s.addShape(pptx.ShapeType.ellipse, {
      x: 5.03,
      y: fy,
      w: 0.28,
      h: 0.28,
      fill: { color: '14435D' },
      line: { color: C.cyan, pt: 1 },
    });
    s.addText(String(idx + 1), {
      x: 5.03,
      y: fy + 0.06,
      w: 0.28,
      h: 0.12,
      fontFace: 'Avenir Next',
      bold: true,
      fontSize: 8,
      color: 'D2F7FF',
      align: 'center',
      margin: 0,
    });
    s.addShape(pptx.ShapeType.roundRect, {
      x: 5.4,
      y: fy - 0.02,
      w: 3.2,
      h: 0.34,
      rectRadius: 0.05,
      fill: { color: '0F2942', transparency: 10 },
      line: { color: C.line, pt: 1 },
    });
    s.addText(step, {
      x: 5.53,
      y: fy + 0.08,
      w: 2.95,
      h: 0.14,
      fontFace: 'Segoe UI',
      fontSize: 9.5,
      color: C.ink,
      margin: 0,
      fit: 'shrink',
    });
  });

  addCard(s, 9.02, 1.25, 3.6, 2.45, {
    title: '3) Trust Score Model',
    body:
      'Deterministic Quality Score: 0.60\n' +
      'Policy and Compliance Score: 0.25\n' +
      'LLM Reasoning Confidence: 0.15\n\n' +
      'Final Trust Score = weighted composite with evidence trace and rationale snapshot.',
    border: C.cyan,
    bg: C.card,
  });

  addCard(s, 9.02, 3.9, 3.6, 2.45, {
    title: '4) Impact at Scale',
    body:
      '• Automated fit-for-purpose decisions across portfolios\n\n' +
      '• Consistent release gates for business users\n\n' +
      '• Faster time-to-insight with lower quality risk\n\n' +
      '• Explainable outcomes for governance and audit.',
    border: C.orange,
    bg: C.cardAlt,
  });
}

const outFile = '/Users/qin.ye/Desktop/Agent-view.pptx';
pptx.writeFile({ fileName: outFile });
console.log(`Created ${outFile}`);
