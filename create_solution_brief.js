const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, WidthType, BorderStyle, AlignmentType, LevelFormat, ShadingType } = require('docx');

// Define styles
const styles = {
    default: {
        heading1: {
            run: {
                size: 32,
                bold: true,
                color: "000000",
                font: "Arial",
            },
            paragraph: {
                spacing: {
                    after: 240,
                },
            },
        },
        heading2: {
            run: {
                size: 26,
                bold: true,
                color: "2E74B5",
                font: "Arial",
            },
            paragraph: {
                spacing: {
                    before: 240,
                    after: 120,
                },
            },
        },
        heading3: {
            run: {
                size: 24,
                bold: true,
                color: "1F4D78",
                font: "Arial",
            },
            paragraph: {
                spacing: {
                    before: 240,
                    after: 120,
                },
            },
        },
        heading4: {
            run: {
                size: 22,
                bold: true,
                color: "000000",
                font: "Arial",
            },
            paragraph: {
                spacing: {
                    before: 180,
                    after: 120,
                },
            },
        }
    },
    paragraphStyles: [
        {
            id: "Normal",
            name: "Normal",
            run: {
                size: 22,
                font: "Arial",
            },
            paragraph: {
                spacing: {
                    after: 120,
                },
            },
        },
        {
            id: "CodeBlock",
            name: "Code Block",
            run: {
                font: "Courier New",
                size: 18,
            },
            paragraph: {
                spacing: {
                    before: 120,
                    after: 120,
                },
                shading: {
                    fill: "F0F0F0",
                    type: ShadingType.CLEAR,
                }
            }
        }
    ]
};

const doc = new Document({
    styles: styles,
    sections: [{
        properties: {
            page: {
                size: {
                    width: 12240, // US Letter
                    height: 15840
                },
                margin: {
                    top: 1440,
                    right: 1440,
                    bottom: 1440,
                    left: 1440,
                },
            },
        },
        children: [
            new Paragraph({
                text: "Solution Brief: Helix OS - The Unified CDO Operating System",
                heading: HeadingLevel.HEADING_1,
            }),

            new Paragraph({
                text: "Executive Summary",
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                children: [
                    new TextRun({
                        text: "Helix OS",
                        bold: true,
                    }),
                    new TextRun(" is the first dedicated \"Operating System\" for Chief Data Officers (CDOs) in the pharmaceutical industry. It moves beyond disjointed point solutions to provide a unified, persona-driven platform for managing the lifecycle, quality, and governance of critical data assets (EHR, Claims, Clinical Trials, CRM)."),
                ],
            }),
            new Paragraph({
                children: [
                    new TextRun("Built on a modern "),
                    new TextRun({
                        text: "\"Signal\" Architecture",
                        bold: true,
                    }),
                    new TextRun(", Helix OS prioritizes high-density executive signals over raw data tables, enabling proactive decision-making through automated verification loops and intelligent agent orchestration."),
                ]
            }),

            new Paragraph({
                text: "High-Level Solution Architecture",
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: "The Helix OS platform bridges the gap between executive decision-making and underlying data infrastructure through a unified interface and an intelligent agentic layer.",
            }),
            new Paragraph({
                text: "[See Solution Architecture Diagram in Technical Documentation]",
                style: "CodeBlock"
            }),


            new Paragraph({
                text: "The Challenge: Governance Fatigue",
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: "Pharma data teams today are overwhelmed by:",
            }),
            new Paragraph({
                text: "• Fragmented Tooling: Quality in one tool, catalog in another, policy in a PDF.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Passive Metadata: Catalogs that are stale the moment they are updated.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Manual Governance: Endlessly chasing data owners for approvals and descriptions.",
                bullet: { level: 0 }
            }),

            new Paragraph({
                text: "The Solution: An Agentic Operating System",
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                children: [
                    new TextRun("Helix OS introduces a revolutionary "),
                    new TextRun({
                        text: "Agentic AI Layer",
                        bold: true,
                    }),
                    new TextRun(" that transforms governance from a manual burden into an automated background process."),
                ]
            }),

            new Paragraph({
                text: "1. The Agentic AI Layer (New)",
                heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph({
                children: [
                    new TextRun("At the heart of Helix OS is a sophisticated multi-agent architecture powered by "),
                    new TextRun({
                        text: "VoltAgent",
                        bold: true,
                    }),
                    new TextRun(", designed to autonomously manage data health and compliance."),
                ]
            }),

            new Paragraph({
                text: "Hierarchical Multi-Agent Structure",
                heading: HeadingLevel.HEADING_4,
            }),
            new Paragraph({
                children: [
                    new TextRun("Helix OS employs a hierarchical multi-agent system where "),
                    new TextRun({ text: "6 Platform-Level Agents", bold: true }),
                    new TextRun(" orchestrate specialized "),
                    new TextRun({ text: "Sub-Agents", bold: true }),
                    new TextRun(" for domain-specific operations.")
                ]
            }),
            new Paragraph({
                text: `┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                                HELIX OS AGENT ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌──────────────┐ │
│  │  POLICY   │ │  QUALITY  │ │  ACCESS   │ │   KPI     │ │  SEARCH   │ │   EVIDENCE   │ │
│  │  AGENT    │ │  AGENT    │ │  AGENT    │ │  AGENT    │ │  AGENT    │ │    AGENT     │ │
│  └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └──────┬───────┘ │
│        │             │             │             │             │              │         │
│  ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐  ┌─────▼─────┐   │
│  │ Sentinel  │ │ Watchman  │ │ Gatekeeper│ │ Analyst   │ │ Indexer   │  │ Designer  │   │
│  │ Codifier  │ │ Auditor   │ │ Provisioner││ Forecaster│ │ Ranker    │  │ Analyst   │   │
│  │ Enforcer  │ │Investigator││ Reviewer  │ │ Alerter   │ │ Recommender│ │ Supervisor│   │
│  │ Arbiter   │ │Diagnostician││ Auditor  │ │ Narrator  │ │ Curator   │  │ Simulator │   │
│  │ Steward   │ │ Governor  │ │ Revoker   │ │ Optimizer │ │ Federator │  │ Scribe    │   │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘ └───────────┘  └───────────┘   │
└─────────────────────────────────────────────────────────────────────────────────────────────┘`,
                style: "CodeBlock"
            }),

            new Paragraph({
                text: "Platform Agent Capabilities",
                heading: HeadingLevel.HEADING_4,
            }),
            // Table
            new Table({
                width: {
                    size: 9360, // 100% of US Letter content width
                    type: WidthType.DXA,
                },
                rows: [
                    new TableRow({
                        tableHeader: true,
                        children: [
                            new TableCell({ children: [new Paragraph({ text: "Agent", style: "RunningHead" })], shading: { fill: "D9D9D9", type: ShadingType.CLEAR }, width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph({ text: "Domain", style: "RunningHead" })], shading: { fill: "D9D9D9", type: ShadingType.CLEAR }, width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph({ text: "Primary Responsibility", style: "RunningHead" })], shading: { fill: "D9D9D9", type: ShadingType.CLEAR }, width: { size: 3120, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph({ text: "Sub-Agents", style: "RunningHead" })], shading: { fill: "D9D9D9", type: ShadingType.CLEAR }, width: { size: 3120, type: WidthType.DXA } }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Policy Agent", bold: true })] })], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Governance")], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Policy lifecycle, compliance, and enforcement automation")], width: { size: 3120, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Sentinel, Codifier, Enforcer, Arbiter, Steward")], width: { size: 3120, type: WidthType.DXA } }),
                        ]
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Quality Agent", bold: true })] })], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Data Quality")], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Data observability, validation, anomaly detection, and remediation")], width: { size: 3120, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Watchman, Auditor, Investigator, Diagnostician, Governor")], width: { size: 3120, type: WidthType.DXA } }),
                        ]
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Access Agent", bold: true })] })], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Access Control")], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Identity management, access requests, and permission lifecycle")], width: { size: 3120, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Gatekeeper, Provisioner, Reviewer, Auditor, Revoker")], width: { size: 3120, type: WidthType.DXA } }),
                        ]
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "KPI Agent", bold: true })] })], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Business Intelligence")], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Metrics tracking, trend analysis, and executive reporting")], width: { size: 3120, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Analyst, Forecaster, Alerter, Narrator, Optimizer")], width: { size: 3120, type: WidthType.DXA } }),
                        ]
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Search Agent", bold: true })] })], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Discovery")], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Asset indexing, semantic search, and cross-catalog federation")], width: { size: 3120, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Indexer, Ranker, Recommender, Curator, Federator")], width: { size: 3120, type: WidthType.DXA } }),
                        ]
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Evidence Agent", bold: true })] })], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("RWE & Clinical")], width: { size: 1560, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Regulatory-grade study design, causal inference, and evidence generation")], width: { size: 3120, type: WidthType.DXA } }),
                            new TableCell({ children: [new Paragraph("Designer, Analyst, Supervisor, Simulator, Scribe")], width: { size: 3120, type: WidthType.DXA } }),
                        ]
                    })
                ]
            }),
            new Paragraph({ text: "" }), // Spacer

            new Paragraph({
                text: "2. Core Functional Modules",
                heading: HeadingLevel.HEADING_3,
            }),

            new Paragraph({
                text: "A. Executive Command Center",
                heading: HeadingLevel.HEADING_4,
            }),
            new Paragraph({
                text: "A high-contrast \"Ops Mode\" dashboard for leadership.",
            }),
            new Paragraph({
                text: "• Risk Heatmap: Global view of data risk across Clinical, Commercial, and R&D domains.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Policy Score Card: Real-time tracking of compliance coverage and adoption.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Value Realization: Quantified commercial impact of data initiatives.",
                bullet: { level: 0 }
            }),

            new Paragraph({
                text: "B. Data Marketplace",
                heading: HeadingLevel.HEADING_4,
            }),
            new Paragraph({
                text: "A consumer-grade shopping experience for data assets.",
            }),
            new Paragraph({
                text: "• Faceted Search: Discovery across Datasets, Products, and AI Models.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Dynamic Asset Views: Rich, metadata-driven pages with automated lineage and quality scores.",
                bullet: { level: 0 }
            }),

            new Paragraph({
                text: "C. AI Registry",
                heading: HeadingLevel.HEADING_4,
            }),
            new Paragraph({
                text: "A dedicated registry for governing AI models and their lifecycle.",
            }),
            new Paragraph({
                text: "• Model Card Generation: Automated generation of model cards with vital metadata.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Performance Tracking: Longitudinal tracking of model accuracy and drift.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Governance Integration: Linking models to training datasets and usage policies.",
                bullet: { level: 0 }
            }),

            new Paragraph({
                text: "D. Quality Center",
                heading: HeadingLevel.HEADING_4,
            }),
            new Paragraph({
                text: "• Automated Observability: Continuous monitoring of pipelines and CDEs.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Trust Scores: \"Certified\" asset indicators based on real-time validation rules.",
                bullet: { level: 0 }
            }),

            new Paragraph({
                text: "E. Policy Center (\"The Governance Library\")",
                heading: HeadingLevel.HEADING_4,
            }),
            new Paragraph({
                text: "• Policy-as-Code: Translates natural language policies into executable technical rules.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Lifecycle Management: Full version control, approval workflows, and automated enforcement.",
                bullet: { level: 0 }
            }),

            new Paragraph({
                text: "F. Evidence Center",
                heading: HeadingLevel.HEADING_4,
            }),
            new Paragraph({
                text: "• Study Design Layer: Cognitive anchoring for GMP-compliant protocols and Target Trial Emulation (TTE).",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Analytics Execution: Automated causal methods (IPTW/PSM) and double programming reconciliation.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Clean Room Governance: Prespecification firewalls and immutable audit trails for regulatory readiness.",
                bullet: { level: 0 }
            }),


            new Paragraph({
                text: "Business Value",
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: "• Accelerated Insights: Reduce time-to-data from weeks to minutes with automated access and discovery.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Risk Reduction: Proactive detection of quality drifts and policy violations.",
                bullet: { level: 0 }
            }),
            new Paragraph({
                text: "• Operational Efficiency: Offload up to 50% of manual stewardship tasks to autonomous agents.",
                bullet: { level: 0 }
            }),

        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("docs/SOLUTION_BRIEF.docx", buffer);
    console.log("Document created successfully at docs/SOLUTION_BRIEF.docx");
});
