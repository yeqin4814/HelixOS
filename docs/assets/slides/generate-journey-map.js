const pptxgen = require('pptxgenjs');
const path = require('path');

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';

// Slide 1: User Journey Map
let slide = pres.addSlide();
slide.background = { color: '0A0A0B' };

// Title
slide.addText("Helix OS: Autonomous Data Brokerage — User Journey Map", { 
    x: 0.5, y: 0.3, w: '90%', h: 0.5, 
    fontSize: 28, color: '00E5FF', bold: true, align: 'left', fontFace: 'Helvetica' 
});

// Subtitle/Persona
slide.addText("Actor: Dr. Elena Chen (Clinical Lead) | Scenario: High-Priority Biomarker Validation (COPD Phase 3)", { 
    x: 0.5, y: 0.8, w: '90%', h: 0.3, 
    fontSize: 14, color: 'CCCCCC', italic: true, align: 'left', fontFace: 'Helvetica' 
});

// Journey Table
const rows = [
    [
        { text: "Phase", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "Discovery", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "Brokerage", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "Validation", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "Access", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "Insight", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
    ],
    [
        { text: "User Action", options: { bold: true, color: '00E5FF' } },
        "Need Phase 3 COPD data for signal validation.",
        "Voyager, show me top 3 trials with PRO endpoints.",
        "Reviews Data Trust Scorecard & Provenance.",
        "Clicks 'Accelerated Access' for COPD-002.",
        "Starts EDA on Synthetic Twin instantly."
    ],
    [
        { text: "Agent System", options: { bold: true, color: '34D399' } },
        "VaultAgent (Indexing)",
        "Voyager (Broker)",
        "EASL (Trust Engine)",
        "Access Agent (Provisioner)",
        "Mastra (Synthetic Engine)"
    ],
    [
        { text: "Pain Point", options: { bold: true, color: 'F87171' } },
        "Legacy silos: 8hr search latency.",
        "Manual mapping of goals to schemas.",
        "Opaque quality; 'Is this data usable?'",
        "2-week ticket-based approval lag.",
        "5-day staging/movement latency."
    ],
    [
        { text: "Helix Edge", options: { bold: true, color: '60A5FA' } },
        "Instant Research Discovery (< 2m)",
        "AI Intent Alignment (Biological Match)",
        "Immutable Provenance Ledger (98% Quality)",
        "Policy-as-Code Authorization (Zero-Wait)",
        "Insight-on-Demand via Synthetic Twins."
    ]
];

slide.addTable(rows, { 
    x: 0.5, y: 1.5, w: 12.3, 
    fontSize: 11, color: 'DDDDDD', fontFace: 'Helvetica',
    border: { pt: 1, color: '333333' },
    valign: 'middle', align: 'center',
    margin: 5
});

// Emotions/Mood Line (Represented as Shapes)
slide.addText("Emotional Trajectory: Anxiety → Delight", { 
    x: 0.5, y: 5.5, fontSize: 12, color: '888888', bold: true 
});

// Points representing the curve
const points = [
    { x: 1.5, y: 6.8, mood: 'low' },
    { x: 4.0, y: 6.5, mood: 'mid' },
    { x: 6.5, y: 6.2, mood: 'mid' },
    { x: 9.0, y: 5.8, mood: 'high' },
    { x: 11.5, y: 5.5, mood: 'delight' }
];

// Add a glowing line (simplified for PPT - use connector or series of lines)
slide.addShape(pres.ShapeType.line, { x: 1.5, y: 6.8, w: 10.0, h: -1.3, line: { color: '00E5FF', width: 3 } });

points.forEach(p => {
    slide.addShape(pres.ShapeType.ellipse, { 
        x: p.x, y: p.y, w: 0.15, h: 0.15, 
        fill: { color: '00E5FF' }, line: { color: 'FFFFFF', width: 1 } 
    });
});

slide.addText("BENCHMARK: 21 Days Legacy → < 15 Mins Helix OS", { 
    x: 0.5, y: 7.0, w: '90%', fontSize: 18, color: '34D399', bold: true, align: 'center' 
});

const outputPath = path.join(__dirname, 'output', 'Helix_OS_User_Journey_Map_EDITABLE.pptx');
pres.writeFile({ fileName: outputPath })
    .then(file => console.log(`Editable Journey Map created at: ${file}`))
    .catch(err => console.error(`Error: ${err}`));
