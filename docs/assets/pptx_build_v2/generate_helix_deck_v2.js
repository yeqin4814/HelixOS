const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const pptxgen = require('pptxgenjs');

// 1. Definition of Mermaid Diagrams
const diagrams = {
  architecture: `flowchart TD
    subgraph Enterprise["Enterprise Boundary"]
        User["Research Scientist"]
        
        subgraph Middleware["Agentic Middleware Pipeline"]
            Req[Request] --> PII[PII Shield]
            PII --> Intent[Intent Engine]
            Intent --> Gov[Governance Gate]
            Gov --> Synthesize[Synthesize]
        end
        
        subgraph Enclave["Secure Enclave (NeMo-Claw / Nexus)"]
            EASL["Enterprise Agentic Semantic Layer (EASL)"]
            UnifiedBrain[("Unified Brain\\n(ContextPlus Memory)")]
        end
        
        subgraph Sources["Verified Sources"]
            MedMCP["Medical MCP (WHO, Cochrane)"]
            RWD["Real-World Data (EHR/Claims)"]
        end
    end
    
    User -->|Natural Language| Req
    Synthesize --> EASL
    EASL <--> UnifiedBrain
    EASL <--> MedMCP
    EASL <--> RWD`,
    
  orchestration: `flowchart TD
    Orch["TeamOrchestrator\\n(OMC Plan-Exec-Verify Pipeline)"]
    
    subgraph Agents["The Research Squad (Platform Agents)"]
        Interviewer["Interviewer Agent\\n(Socratic Discovery)"]
        Semantic["Semantic Agent\\n(Ontology)"]
        Search["Search Librarian\\n(Cross-catalog)"]
        Quality["Quality Agent\\n(Anomaly Detection)"]
        
        subgraph Evidence["Evidence Agent (Driver)"]
            direction LR
            Researcher[Researcher]
            Designer[Designer]
            Analyst[Analyst]
            Supervisor[Supervisor]
            Scribe[Scribe]
        end
    end
    
    Orch --> Interviewer
    Orch --> Semantic
    Orch --> Search
    Orch --> Quality
    Orch --> Evidence`,
    
  omop: `flowchart LR
    Raw[("Raw Source Data\\n(EHR, Claims)")] --> Landing
    
    subgraph Pipeline["4-Stage OMOP ETL Engine"]
        Landing["1. Landing Zone\\n(Source Alignment)"]
        Trans["2. Transformation\\n(Cartographer AI)"]
        Stand["3. Standardization\\n(Global Terminology Bridge)"]
        Valid["4. Validation\\n(Quality Agent)"]
        
        Landing --> Trans --> Stand --> Valid
    end
    
    Valid --> OMOP[("OMOP CDM 5.4 \\n Data Foundation")]`,
    
  notebook: `flowchart LR
    subgraph Ingestion["Multi-Format Ingestion"]
        direction TD
        PDF[PDFs] --> Parser
        DOI[DOIs] --> Parser
        Word[Word Docs] --> Parser
    end
    
    subgraph Notebook["Research Notebook (open-notebook MCP)"]
        direction LR
        Parser --> SemanticRAG["Semantic RAG"]
        SemanticRAG --> Scout["Search Agent (Librarian)\\nScout Missions"]
        Scout --> Cards["Discovery Cards\\n(Semantic Evidence Graph)"]
    end
    
    subgraph Verification["HITL Validation"]
        direction LR
        Cards --> Scientist{HITL Review}
        Scientist -- Approve --> Baseline["Synthesized Evidence Baseline"]
        Scientist -- Reject/Refine --> Scout
    end`,
    
  protocol: `flowchart LR
    Baseline["Synthesized\\nEvidence"] --> PICO["PICO/PECO Automation\\n(NLP Extraction)"]
    
    subgraph Engine["Autonomous Protocol Engine"]
        PICO --> Sim["Digital Twin Simulation\\n(100M+ Clinical Twins)"]
        Sim --> Feasible{Cohort Feasible?}
        Feasible -- Yes --> TTE["Target Trial Emulation (TTE)\\n(ICH E9(R1) Rules)"]
        Feasible -- No --> Adjust["Adjust inclusion/\\nexclusion criteria"]
        Adjust --> Sim
    end
    
    TTE --> Draft["Automated Protocol Draft"]`,
    
  rwe: `flowchart LR
    subgraph Lifecycle["6-Phase RWE Evidence Lifecycle"]
        direction LR
        Intake[Intake] --> Feasibility[Feasibility Scoring \\n FfP Engine]
        Feasibility --> Design[Design & Protocol]
        Design --> Review[Scientific Review]
        Review --> Governance[Ethics/Governance]
        Governance --> Analytics[Reporting & Analytics \\n PSM, IPTW, TMLE]
    end`
};

// 2. Output and Render PNGs
const buildDir = path.join(__dirname, 'pptx_build_v2');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir);
}

for (const [name, content] of Object.entries(diagrams)) {
  const mmdPath = path.join(buildDir, `${name}.mmd`);
  const pngPath = path.join(buildDir, `${name}.png`);
  fs.writeFileSync(mmdPath, content);
  
  if (!fs.existsSync(pngPath)) {
    try {
      execSync(`npx -y @mermaid-js/mermaid-cli -i "${mmdPath}" -o "${pngPath}" -b transparent -t default -s 4`, { stdio: 'inherit' });
    } catch (e) {
      console.error(`Error generating PNG for ${name}: `, e.message);
    }
  }
}

// 3. Setup PPTX Context
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';

const theme = {
  primary: "1E3A8A",    // Deep Blue
  secondary: "3B82F6",  // Royal Blue
  accent: "10B981",     // Emerald Green
  light: "DBEAFE",      // Light Blue
  textDark: "1E293B",   // Slate 800
  textLight: "64748B",  // Slate 500
  bg: "F8FAFC"          // White/Gray background
};

function addHeader(slide, text) {
  slide.addText(text, { x: 0.5, y: 0.25, w: 9, h: 0.6, fontSize: 32, fontFace: "Arial", color: theme.primary, bold: true });
  slide.addShape(pres.shapes.LINE, { x: 0.5, y: 0.9, w: 9, h: 0, line: { color: theme.accent, width: 2 } });
}

let pageNum = 1;
function addBadge(slide) {
  slide.addShape(pres.shapes.OVAL, { x: 9.3, y: 5.1, w: 0.4, h: 0.4, fill: { color: theme.accent } });
  slide.addText(String(pageNum++), { x: 9.3, y: 5.1, w: 0.4, h: 0.4, fontSize: 12, fontFace: "Arial", color: "FFFFFF", bold: true, align: "center", valign: "middle" });
}

// =======================
// SLIDES
// =======================

// 1. Title Slide
let slide = pres.addSlide();
slide.background = { color: theme.primary };
slide.addText("Helix OS", { x: 1, y: 1.5, w: 8, h: 1.5, fontSize: 64, fontFace: "Arial", color: theme.bg, bold: true, align: "center" });
slide.addText("Solution Overview for Research Scientists", { x: 1, y: 3.2, w: 8, h: 1, fontSize: 28, fontFace: "Arial", color: theme.light, align: "center" });
slide.addText("Turning Data Chaos into Regulatory-Grade Clinical Evidence", { x: 1, y: 3.8, w: 8, h: 1, fontSize: 18, fontFace: "Arial", color: "A7F3D0", align: "center" });
slide.notes = "Introducing Helix OS, the next-gen Agentic operating system tailored to bridge chaotic real-world data and stringent clinical science standards.";

// 2. The Solution (Summary)
slide = pres.addSlide();
slide.background = { color: theme.bg };
addHeader(slide, "The Legacy Challenge vs. Helix OS");
slide.addText([
  { text: "Legacy Systems Limit Acceleration\n" , options: { bold: true, bullet: true, color: theme.textDark } },
  { text: "Research scientists frequently wrangle with disjointed EHR outputs, unstandardized terminology, and disjointed literature synthesis pipelines causing extreme delays.\n\n" },
  { text: "The Solution: An Autonomous Chief of Staff\n", options: { bold: true, bullet: true, color: theme.textDark } },
  { text: "Helix OS is a unified operating system that fuses an intelligent Agentic Middleware Pipeline with a Secure Enclave Architecture.\n\n" },
  { text: "Core Value Pillars\n", options: { bold: true, bullet: true, color: theme.textDark } },
  { text: "• High-Fidelity Data Preparation (OMOP 5.4 conversion)\n• Semantic Evidence Hub (Unified Brain mapping)\n• Automated Target Trial Emulation (ICH E9 compliance)" }
], { x: 0.5, y: 1.4, w: 9, h: 3.5, fontSize: 18, fontFace: "Arial", color: theme.textLight, bullet: false });
addBadge(slide);

// 3. Architecture Full Visual
slide = pres.addSlide();
slide.background = { color: theme.bg };
addHeader(slide, "System Architecture & Secure Enclave");
slide.addImage({ path: path.join(buildDir, 'architecture.png'), x: 0.5, y: 1.0, w: 9, h: 4.0, sizing: { type: 'contain' } });
slide.addText("The Agentic Middleware strips PII before forwarding commands to the Landlocked Secure Enclave (EASL).", { x: 0.5, y: 5.15, w: 8.5, h: 0.4, fontSize: 14, fontFace: "Arial", color: theme.textDark });
slide.notes = "Data Privacy & Security Core: Helix OS enforces strict boundary controls. Natural language queries flow through the Agentic Middleware Pipeline which strips PII and gates requests via governance policy.\n\nThe Unified Brain ContextPlus maps interactions, discovering schemas while retaining long-term memory inside a semantic graph. Information cannot exit the Landlocked kernel.";
addBadge(slide);

// 4. Orchestration Full Visual
slide = pres.addSlide();
slide.background = { color: theme.bg };
addHeader(slide, "Agent Orchestration: Socratic & Multi-Faceted");
slide.addImage({ path: path.join(buildDir, 'orchestration.png'), x: 0.5, y: 1.0, w: 9, h: 4.0, sizing: { type: 'contain' } });
slide.addText("Structured 'Plan-Exec-Verify' Pipeline utilizing explicit rigor markers (e.g. [STAT]) for absolute auditability.", { x: 0.5, y: 5.15, w: 8.5, h: 0.4, fontSize: 14, fontFace: "Arial", color: theme.textDark });
slide.notes = "The TeamOrchestrator segments workloads logically, preventing AI 'drift' during extensive RWE synthesis tasks.\n\nThe Interviewer Agent clarifies objectives dynamically with the scientist before deploying the deep-dive team.\nThe Evidence Sub-Agent Collective uses explicit rigor markers to ensure absolute auditability.";
addBadge(slide);

// 5. OMOP Pipeline Full Visual
slide = pres.addSlide();
slide.background = { color: theme.bg };
addHeader(slide, "OMOP Conversion: 4-Stage Declarative ETL");
slide.addImage({ path: path.join(buildDir, 'omop.png'), x: 0.5, y: 1.0, w: 9, h: 4.0, sizing: { type: 'contain' } });
slide.addText("Autonomous Schema Discovery and Graph-traversal via the Global Terminology Bridge.", { x: 0.5, y: 5.15, w: 8.5, h: 0.4, fontSize: 14, fontFace: "Arial", color: theme.textDark });
slide.notes = "Transforming chaos into regulatory-ready schema natively. Cartographer Schema Discovery analyzes raw extracts to auto-map columns.\nGlobal Terminology Bridge creates a graph-traversal map from hospital variants to standardized SNOMED/RxNorm concepts.\nAdditionally, the Oncology Episode Agent bypasses rigid schema entirely by parsing free-form pathology reports to insert TNM staging directly into the OMOP Oncology extension.";
addBadge(slide);

// 6. Research Notebook Full Visual
slide = pres.addSlide();
slide.background = { color: theme.bg };
addHeader(slide, "Research Notebook: The Evidence Synthesis Hub");
slide.addImage({ path: path.join(buildDir, 'notebook.png'), x: 0.5, y: 1.0, w: 9, h: 4.0, sizing: { type: 'contain' } });
slide.addText("Multi-Format Ingestion via 'Discovery Cards' and autonomous Search Agent Scout Missions.", { x: 0.5, y: 5.15, w: 8.5, h: 0.4, fontSize: 14, fontFace: "Arial", color: theme.textDark });
slide.notes = "PDFs, DOIs, and Docs are converted automatically into actionable 'Discovery Cards' using the open-notebook MCP framework.\nThe Search Agent Librarian explicitly searches literature arrays overnight, generating a unified Semantic Evidence Graph for tomorrow's work.\nFinal approval of all synthesised data resides entirely with the Scientist (Human-In-The-Loop).";
addBadge(slide);

// 7. Protocol Engine Full Visual
slide = pres.addSlide();
slide.background = { color: theme.bg };
addHeader(slide, "Autonomous Protocol Engine");
slide.addImage({ path: path.join(buildDir, 'protocol.png'), x: 0.5, y: 1.0, w: 9, h: 4.0, sizing: { type: 'contain' } });
slide.addText("Testing Cohort Feasibility against 100M+ Digital Twins before implementing Target Trial Emulation.", { x: 0.5, y: 5.15, w: 8.5, h: 0.4, fontSize: 14, fontFace: "Arial", color: theme.textDark });
slide.notes = "The Protocol Engine utilizes NLP to extract PICO criteria from synthesized baselines. It directly runs complex cohort feasibility simulations across an expansive clinical digital twin model repository.\nBy using Target Trial Emulation (TTE), Helix OS ensures generated protocol designs mathematically adhere to the stringent ICH E9(R1) regulatory parameters before physical site kickoff.";
addBadge(slide);

// 8. RWE LifeCycle Full Visual
slide = pres.addSlide();
slide.background = { color: theme.bg };
addHeader(slide, "Evidence Center: Full RWE Lifecycle Governance");
slide.addImage({ path: path.join(buildDir, 'rwe.png'), x: 0.5, y: 1.0, w: 9, h: 4.0, sizing: { type: 'contain' } });
slide.addText("End-to-end evidence supervision, employing TMLE/PSM methodologies across verified datasets.", { x: 0.5, y: 5.15, w: 8.5, h: 0.4, fontSize: 14, fontFace: "Arial", color: theme.textDark });
slide.notes = "The Evidence Center manages real-world findings from inception to regulatory disclosure. Feasibility Scoring engines confirm data density is sufficient early-on.\nCausal methodologies like PSM and TMLE are run automatically.\nSignal Lab component reads unstructured continuous high-fidelity waveform sensor data to detect anomalies and drive PMCF compliance for MedTech.";
addBadge(slide);

// 9. Summary/Impact Slide
slide = pres.addSlide();
slide.background = { color: theme.primary };
slide.addText("The Helix OS Scientific Edge", { x: 1, y: 1.2, w: 8, h: 1, fontSize: 44, fontFace: "Arial", color: "FFFFFF", bold: true, align: "center" });
slide.addText([
  { text: "Accelerated Timelines: ", options: { bold: true, color: theme.accent } },
  { text: "Weeks of manual RWE aggregation transformed into overnight Agentic Scout Missions.\n\n", options: { color: "FFFFFF" } },
  { text: "Clinical Rigor: ", options: { bold: true, color: theme.accent } },
  { text: "Inbuilt ICH E9(R1) compliance stops unviable studies before deployment.\n\n", options: { color: "FFFFFF" } },
  { text: "Seamless Interoperability: ", options: { bold: true, color: theme.accent } },
  { text: "Bridging unstructured pathologies and proprietary claims formats directly into OMOP CDM.", options: { color: "FFFFFF" } }
], { x: 1, y: 2.2, w: 8, h: 3, fontSize: 20, fontFace: "Arial", align: "center" });
addBadge(slide);

// Render
const outPath = path.join("/Users/nan/.gemini/antigravity/brain/e8637ef1-8590-4e3a-9353-ea12c7973dcf/artifacts", 'HelixOS_Research_Overview_V4.pptx');
pres.writeFile({ fileName: outPath })
  .then(fileName => {
    console.log(`Successfully created: ${fileName}`);
  })
  .catch(err => {
    console.error(`Error generating PPTX:`, err);
  });
