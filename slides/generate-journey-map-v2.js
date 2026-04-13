const pptxgen = require('pptxgenjs');
const path = require('path');

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';

// Slide 1: V2 User Journey Map
let slide = pres.addSlide();
slide.background = { color: '0A0A0B' };

// Title
slide.addText("Helix OS: Autonomous Data Brokerage — User Journey Map v2", { 
    x: 0.5, y: 0.3, w: '90%', h: 0.5, 
    fontSize: 28, color: '00E5FF', bold: true, align: 'left', fontFace: 'Helvetica' 
});

// Subtitle/Persona
slide.addText("Actor: Dr. Elena Chen (Clinical Lead) | Paradigm: Zero-Wait Intent-to-Insight", { 
    x: 0.5, y: 0.8, w: '90%', h: 0.3, 
    fontSize: 14, color: 'CCCCCC', italic: true, align: 'left', fontFace: 'Helvetica' 
});

// Journey Table
const rows = [
    [
        { text: "Phase", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "01: Intent (ZMOT)", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "02: Matching (FMOT)", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "03: Trust (SMOT)", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "04: Access (SMOT)", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
        { text: "05: Insight (UMOT)", options: { bold: true, color: 'FFFFFF', fill: '1E1E2E' } },
    ],
    [
        { text: "User Action", options: { bold: true, color: '00E5FF' } },
        "Prompting Voyager for biomarker signals.",
        "Autonomous Agent-led cohort matching.",
        "Verifying immutable Trust Score (98%).",
        "Policy-as-Code instant authorization.",
        "Mastra Twin launch for zero-wait EDA."
    ],
    [
        { text: "Agent System", options: { bold: true, color: '34D399' } },
        "VaultAgent / Voyager",
        "Voyager (Broker)",
        "EASL (Trust Engine)",
        "Access Agent (Provisioner)",
        "Mastra (Synthetic Engine)"
    ],
    [
        { text: "Status Quo Pain", options: { bold: true, color: 'F87171' } },
        "4-8hr manual search across siloes.",
        "3-5 days manual schema mapping.",
        "Opaque quality/Provenance risk.",
        "2-week ticket-based legal lag.",
        "5+ days data staging latency."
    ],
    [
        { text: "Helix Edge", options: { bold: true, color: '60A5FA' } },
        "Semantic Discovery (< 2m)",
        "100% Biological Intent Alignment",
        "Immutable Audit Chain Verification",
        "Zero-Wait Provisioning Engine",
        "Instant Insight via High-Fidelity Twins"
    ]
];

slide.addTable(rows, { 
    x: 0.5, y: 1.5, w: 12.3, 
    fontSize: 10, color: 'DDDDDD', fontFace: 'Helvetica',
    border: { pt: 0.5, color: '333333' },
    valign: 'middle', align: 'center',
    margin: 5
});

// Emotional Curve Graph
slide.addText("Emotional Trajectory: Baseline Anxiety → Flow State", { 
    x: 0.5, y: 5.5, fontSize: 12, color: '888888', bold: true 
});

// Points representing the curve (normalized to slide coords)
const points = [
    { x: 1.5, y: 6.8 }, 
    { x: 4.0, y: 6.5 }, 
    { x: 6.5, y: 6.0 }, 
    { x: 9.0, y: 5.4 }, 
    { x: 11.5, y: 5.0 }
];

// Connection line
slide.addShape(pres.ShapeType.line, { x: 1.5, y: 6.8, w: 10.0, h: -1.8, line: { color: '00E5FF', width: 2 } });

points.forEach(p => {
    slide.addShape(pres.ShapeType.ellipse, { 
        x: p.x, y: p.y, w: 0.12, h: 0.12, 
        fill: { color: '00E5FF' }, line: { color: 'FFFFFF', width: 1 } 
    });
});

// Benchmarks
slide.addText("LEGACY: 21 Days", { 
    x: 0.5, y: 7.2, w: 3, fontSize: 18, color: 'F87171', bold: true, align: 'center' 
});
slide.addText("HELIX OS: < 15 Mins", { 
    x: 4.5, y: 7.2, w: 3, fontSize: 18, color: '34D399', bold: true, align: 'center' 
});
slide.addText("V2 VALIDATED COMPLIANT", { 
    x: 8.5, y: 7.2, w: 3, fontSize: 12, color: '00E5FF', bold: true, align: 'center' 
});

const outputPath = path.join(__dirname, 'output', 'Helix_OS_User_Journey_Map_V2_EDITABLE.pptx');
pres.writeFile({ fileName: outputPath })
    .then(file => console.log(`V2 Journey Map created at: ${file}`))
    .catch(err => console.error(`Error: ${err}`));
