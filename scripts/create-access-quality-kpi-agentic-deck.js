#!/usr/bin/env node

const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'GitHub Copilot';
pptx.company = 'Helix OS';
pptx.subject = 'Access Quality KPI Agentic Workflow';
pptx.title = 'Helix OS Agentic Control Plane';
pptx.lang = 'en-US';

const C = {
  navy: '0B1220',
  slate: '111827',
  white: 'FFFFFF',
  text: '0F172A',
  muted: '64748B',
  border: 'D7E0EA',
  soft: 'F8FAFC',
  blue: '0284C7',
  cyan: '0891B2',
  green: '059669',
  orange: 'EA580C',
  rose: 'E11D48',
  violet: '7C3AED'
};

const ARTIFACTS_DIR = path.resolve(__dirname, '..', 'artifacts');

function header(s, title, kicker) {
  s.background = { color: C.white };
  s.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: 13.33, h: 0.72,
    fill: { color: C.navy }, line: { color: C.navy, transparency: 100 }
  });
  s.addText(title, {
    x: 0.4, y: 0.14, w: 8.8, h: 0.32,
    fontFace: 'Aptos Display', bold: true, fontSize: 22, color: C.white
  });
  s.addText(kicker, {
    x: 8.9, y: 0.17, w: 3.9, h: 0.2,
    fontFace: 'Aptos', fontSize: 9, color: '94A3B8', align: 'right'
  });
}

function card(s, x, y, w, h, title, body, accent) {
  s.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    rectRadius: 0.06,
    fill: { color: C.soft }, line: { color: C.border, pt: 1 }
  });
  s.addShape(pptx.ShapeType.rect, {
    x, y, w, h: 0.11,
    fill: { color: accent }, line: { color: accent, transparency: 100 }
  });
  s.addText(title, {
    x: x + 0.16, y: y + 0.17, w: w - 0.32, h: 0.25,
    fontFace: 'Aptos Display', bold: true, fontSize: 13, color: C.text
  });
  s.addText(body, {
    x: x + 0.16, y: y + 0.48, w: w - 0.32, h: h - 0.58,
    fontFace: 'Aptos', fontSize: 9.5, color: C.muted, fit: 'shrink'
  });
}

function bullets(s, x, y, w, h, title, items) {
  card(s, x, y, w, h, title, '', C.blue);
  const runs = [];
  items.forEach((it) => runs.push({ text: it, options: { bullet: { indent: 12 }, breakLine: true } }));
  s.addText(runs, {
    x: x + 0.14, y: y + 0.45, w: w - 0.28, h: h - 0.52,
    fontFace: 'Aptos', fontSize: 9.4, color: C.text, paraSpaceAfterPt: 6
  });
}

function screenshotPlaceholder(s, x, y, w, h, label) {
  s.addShape(pptx.ShapeType.rect, {
    x, y, w, h,
    fill: { color: 'EEF2F7' }, line: { color: '94A3B8', pt: 1.5, dash: 'dash' }
  });
  s.addText('Screenshot Placeholder', {
    x: x + 0.2, y: y + h/2 - 0.18, w: w - 0.4, h: 0.2,
    fontFace: 'Aptos', bold: true, fontSize: 11, color: C.muted, align: 'center'
  });
  s.addText(label, {
    x: x + 0.2, y: y + h/2 + 0.03, w: w - 0.4, h: 0.2,
    fontFace: 'Aptos', fontSize: 9, color: C.muted, align: 'center'
  });
}

function addScreenshotOrPlaceholder(s, x, y, w, h, fileName, label) {
  const imgPath = path.join(ARTIFACTS_DIR, fileName);
  if (fs.existsSync(imgPath)) {
    s.addImage({ path: imgPath, x, y, w, h });
    s.addShape(pptx.ShapeType.rect, {
      x, y: y + h - 0.26, w, h: 0.26,
      fill: { color: '000000', transparency: 28 },
      line: { color: '000000', transparency: 100 }
    });
    s.addText(label, {
      x: x + 0.12, y: y + h - 0.2, w: w - 0.24, h: 0.15,
      fontFace: 'Aptos', fontSize: 8, color: C.white, bold: true
    });
    return;
  }
  screenshotPlaceholder(s, x, y, w, h, `${label} (${fileName})`);
}

function addTable(s, rows, opts) {
  s.addTable(rows, Object.assign({
    fontFace: 'Aptos', fontSize: 9,
    border: { pt: 1, color: C.border },
    margin: 0.04
  }, opts));
}

// Slide 1
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.14, h: 7.5, fill: { color: C.blue }, line: { color: C.blue, transparency: 100 } });
  s.addText('Helix OS Agentic Control Plane', {
    x: 0.5, y: 1.2, w: 8.6, h: 0.6,
    fontFace: 'Aptos Display', bold: true, fontSize: 30, color: C.white
  });
  s.addText('Access, Quality, and KPI agents under one governed decision system.', {
    x: 0.5, y: 2.1, w: 9.2, h: 0.5,
    fontFace: 'Aptos', fontSize: 15, color: 'CBD5E1'
  });
  s.addText('Executive Storyline | June 2026', {
    x: 0.5, y: 6.7, w: 4.5, h: 0.2,
    fontFace: 'Aptos', fontSize: 10, color: '94A3B8'
  });
}

// Slide 2
{
  const s = pptx.addSlide();
  header(s, 'The Business Problem', 'Act I: Why it matters');
  bullets(s, 0.5, 1.0, 6.0, 2.1, 'Current friction', [
    'Access approvals create workflow latency.',
    'Data quality issues create rework and confidence loss.',
    'KPI interpretation is fragmented across teams.'
  ]);
  bullets(s, 6.8, 1.0, 6.0, 2.1, 'Target outcome', [
    'Faster decisions with policy guardrails.',
    'Lower operational risk with auditable execution.',
    'One command model for leaders and operators.'
  ]);
  const rows = [
    [
      { text: 'Pressure', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Observed Impact', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Strategic Response', options: { bold: true, fill: { color: C.slate }, color: C.white } }
    ],
    ['Speed', 'Longer cycle time', 'Agent-assisted triage and routing'],
    ['Risk', 'Inconsistent controls', 'Deterministic policy gates'],
    ['Cost', 'Manual coordination overhead', 'Specialist agent orchestration']
  ];
  addTable(s, rows, { x: 0.5, y: 3.5, w: 12.3, colW: [2.2, 4.2, 5.9] });
}

// Slide 3
{
  const s = pptx.addSlide();
  header(s, 'Three Specialists, One Control Plane', 'Act I: Operating model');
  card(s, 0.7, 1.2, 3.8, 2.2, 'Access Agent', 'Risk-based access decisions with deterministic role and sensitivity logic.', C.orange);
  card(s, 4.8, 1.2, 3.8, 2.2, 'Quality Agent', 'Parallel quality surveillance, validation, anomaly investigation, and remediation.', C.green);
  card(s, 8.9, 1.2, 3.8, 2.2, 'KPI Agent', 'Conversational metric intelligence that turns telemetry into decision guidance.', C.violet);
  card(s, 2.8, 4.0, 7.7, 1.9, 'Shared Governance Spine', 'Policy checks, trace capture, and approval semantics coordinate all three agents for trustworthy execution.', C.blue);
}

// Slide 4
{
  const s = pptx.addSlide();
  header(s, 'Sense -> Model -> Decide -> Act', 'Act II: Workflow mechanics');
  card(s, 0.6, 2.0, 2.8, 1.5, 'Sense', 'Requests and telemetry captured.', C.cyan);
  card(s, 3.7, 2.0, 2.8, 1.5, 'Model', 'Specialists classify and synthesize.', C.cyan);
  card(s, 6.8, 2.0, 2.8, 1.5, 'Decide', 'Policy gates and approvals applied.', C.cyan);
  card(s, 9.9, 2.0, 2.8, 1.5, 'Act', 'Execute, notify, and log outcomes.', C.cyan);
  s.addShape(pptx.ShapeType.chevron, { x: 2.9, y: 2.45, w: 0.6, h: 0.6, fill: { color: C.border }, line: { color: C.border } });
  s.addShape(pptx.ShapeType.chevron, { x: 6.0, y: 2.45, w: 0.6, h: 0.6, fill: { color: C.border }, line: { color: C.border } });
  s.addShape(pptx.ShapeType.chevron, { x: 9.1, y: 2.45, w: 0.6, h: 0.6, fill: { color: C.border }, line: { color: C.border } });
  bullets(s, 0.6, 4.2, 12.2, 1.8, 'Leadership significance', [
    'Human control is explicit at decision points.',
    'Agent autonomy increases throughput without bypassing governance.',
    'Every action path is explainable and traceable.'
  ]);
}

// Slide 5
{
  const s = pptx.addSlide();
  header(s, 'Access Agent Deep Dive', 'Act II: Specialist behavior');
  card(s, 0.6, 1.0, 5.5, 2.1, 'Decision logic', 'Inputs combine role, asset sensitivity, and request intent into risk-scored outcomes: approve, manual review, reject.', C.orange);
  const rows = [
    [
      { text: 'Input Factor', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Influence on Risk', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Typical Action', options: { bold: true, fill: { color: C.slate }, color: C.white } }
    ],
    ['Asset sensitivity', 'Higher classification increases score', 'Review or reject path'],
    ['Requester role', 'Privileged role can reduce risk', 'Approve or review path'],
    ['Use intent', 'Ambiguous use elevates risk', 'Manual review escalation']
  ];
  addTable(s, rows, { x: 0.6, y: 3.4, w: 6.2, colW: [1.9, 2.2, 2.1] });
  addScreenshotOrPlaceholder(
    s,
    7.1,
    1.0,
    5.7,
    4.6,
    'verification_blackwell_20260430.png',
    'Access runtime verification snapshot'
  );
}

// Slide 6
{
  const s = pptx.addSlide();
  header(s, 'Quality Agent Deep Dive', 'Act II: Specialist behavior');
  card(s, 0.6, 1.0, 12.2, 1.5, 'Parallel orchestration', 'Specialized quality streams run in parallel and are synthesized into one recommendation with escalation-ready trace context.', C.green);
  const rows = [
    [
      { text: 'Sub-agent Function', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Detection Scope', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Business Impact', options: { bold: true, fill: { color: C.slate }, color: C.white } }
    ],
    ['Watchman', 'Freshness and data flow health', 'Prevents stale decision inputs'],
    ['Auditor', 'Rule conformance and score impact', 'Reduces compliance drift'],
    ['Investigator', 'Anomaly diagnosis and root signal', 'Speeds triage and remediation']
  ];
  addTable(s, rows, { x: 0.6, y: 2.8, w: 7.0, colW: [1.6, 2.4, 3.0] });
  addScreenshotOrPlaceholder(
    s,
    7.9,
    2.8,
    4.9,
    2.8,
    'vercel_data_quality.jpg',
    'Quality dashboard and trust indicators'
  );
}

// Slide 7
{
  const s = pptx.addSlide();
  header(s, 'KPI Agent Deep Dive', 'Act II: Specialist behavior');
  card(s, 0.6, 1.0, 12.2, 1.5, 'Conversational KPI intelligence', 'Executive prompts are translated into metric retrieval and synthesized into an action-oriented narrative.', C.violet);
  card(s, 0.6, 2.9, 2.7, 1.2, 'Query', 'Leadership question', C.violet);
  card(s, 3.6, 2.9, 2.7, 1.2, 'Retrieve', 'Metrics and context', C.violet);
  card(s, 6.6, 2.9, 2.7, 1.2, 'Synthesize', 'Narrative and trend', C.violet);
  card(s, 9.6, 2.9, 3.2, 1.2, 'Recommend', 'Next best action', C.violet);
  addScreenshotOrPlaceholder(
    s,
    0.6,
    4.5,
    12.2,
    1.5,
    'local_easl_center.jpg',
    'Command center interaction surface'
  );
}

// Slide 8
{
  const s = pptx.addSlide();
  header(s, 'Governance Envelope', 'Act II: Control mechanics');
  const rows = [
    [
      { text: 'Stage', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Deterministic Check', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'AI Contribution', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Audit Artifact', options: { bold: true, fill: { color: C.slate }, color: C.white } }
    ],
    ['Ingress', 'Role and payload validation', 'None', 'Request metadata'],
    ['Routing', 'Policy boundaries', 'Intent classification', 'Routing trace'],
    ['Decision', 'Approval semantics', 'Recommendation synthesis', 'Governance decision event'],
    ['Execution', 'Action permissions', 'Narrative output', 'Outcome and timing logs']
  ];
  addTable(s, rows, { x: 0.6, y: 1.1, w: 12.2, colW: [1.7, 3.3, 3.2, 4.0] });
  bullets(s, 0.6, 4.2, 12.2, 1.8, 'Architecture principle', [
    'Deterministic guardrails constrain probabilistic inference.',
    'Control and explainability are first-class outcomes, not byproducts.'
  ]);
}

// Slide 9
{
  const s = pptx.addSlide();
  header(s, 'Reliability and Self-Healing', 'Act II: Operational stability');
  bullets(s, 0.6, 1.0, 6.0, 2.2, 'Resilience mechanics', [
    'Structured retries with bounded attempts.',
    'Timeout wrappers for inference and graph execution.',
    'Fallback responses when model calls fail.',
    'Error schemas and trace capture for diagnosis.'
  ]);
  bullets(s, 6.8, 1.0, 6.0, 2.2, 'Business implications', [
    'Service continuity during transient AI failures.',
    'Reduced operator disruption and handoff delays.',
    'Auditability preserved even under degraded mode.'
  ]);
  addScreenshotOrPlaceholder(
    s,
    0.6,
    3.6,
    12.2,
    2.2,
    'verification_blackwell_20260430.png',
    'Runtime verification and reliability evidence'
  );
}

// Slide 10
{
  const s = pptx.addSlide();
  header(s, 'End-User Journey: Medical Affairs', 'Act III: Human-AI partnership');
  card(s, 0.6, 1.2, 2.8, 1.1, '1. Initiate', 'Submit request or ask question', C.blue);
  card(s, 3.7, 1.2, 2.8, 1.1, '2. Analyze', 'Agents collaborate by specialty', C.blue);
  card(s, 6.8, 1.2, 2.8, 1.1, '3. Decide', 'Policy gate and optional approval', C.blue);
  card(s, 9.9, 1.2, 2.8, 1.1, '4. Execute', 'Action, trace, and KPI update', C.blue);
  addScreenshotOrPlaceholder(
    s,
    0.6,
    2.8,
    5.9,
    2.9,
    'local_easl_center.jpg',
    'Workflow initiation and guidance view'
  );
  addScreenshotOrPlaceholder(
    s,
    6.9,
    2.8,
    5.9,
    2.9,
    'verification_blackwell_20260430.png',
    'Execution confirmation and audit evidence'
  );
}

// Slide 11
{
  const s = pptx.addSlide();
  header(s, 'Business Value Scorecard', 'Act III: Quantified value');
  const rows = [
    [
      { text: 'Metric', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Baseline', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: '90-Day Target', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Value Driver', options: { bold: true, fill: { color: C.slate }, color: C.white } },
      { text: 'Owner', options: { bold: true, fill: { color: C.slate }, color: C.white } }
    ],
    ['Access decision cycle time', 'TBD', '-30%', 'Risk-based triage', 'Access Lead'],
    ['Quality incident turnaround', 'TBD', '-25%', 'Parallel diagnostics', 'Data Quality Lead'],
    ['Manual review load', 'TBD', '-20%', 'Deterministic pre-filtering', 'Governance Lead'],
    ['Compliance exception rate', 'TBD', '-15%', 'Policy gates and trace', 'Risk and Compliance'],
    ['KPI decision latency', 'TBD', '-35%', 'Conversational KPI synthesis', 'Business Operations']
  ];
  addTable(s, rows, { x: 0.5, y: 1.1, w: 12.3, colW: [2.8, 1.4, 1.8, 3.8, 2.5] });
}

// Slide 12
{
  const s = pptx.addSlide();
  header(s, 'Execution Roadmap and Ask', 'Act III: Next 90 days');
  card(s, 0.7, 1.2, 3.9, 2.0, 'Wave 1: Trust foundation', 'Governance hardening, truthful runtime status, and policy/trace closure.', C.rose);
  card(s, 4.9, 1.2, 3.9, 2.0, 'Wave 2: Runtime completion', 'Align Access and KPI runtime paths with graph-grade orchestration.', C.orange);
  card(s, 9.1, 1.2, 3.9, 2.0, 'Wave 3: Operating cadence', 'Unified operator workflows and scorecard-driven management cadence.', C.green);
  bullets(s, 0.7, 3.6, 12.3, 2.2, 'Executive ask', [
    'Approve the 90-day implementation and measurement plan.',
    'Nominate business and technical owners for scorecard metrics.',
    'Authorize governance-first hardening before additional feature expansion.'
  ]);
}

pptx.writeFile({ fileName: 'artifacts/helix-os-access-quality-kpi-agentic-deck.pptx' });
