#!/usr/bin/env node

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Helix OS";
pres.company = "Helix OS";
pres.subject = "Helix OS on Palantir Foundry — Compatibility Assessment";
pres.title = "Helix OS on Foundry — Executive Decision Cut";
pres.lang = "en-US";

const colors = {
  navy: "0E1A2B",
  cobalt: "1D4ED8",
  sky: "93C5FD",
  white: "FFFFFF",
  slate: "334155",
  gray: "64748B",
  light: "F8FAFC",
  mint: "0EA5A4",
  amber: "F59E0B",
  rose: "E11D48",
  green: "16A34A"
};

function addSpeakerNotes(slide, notes) {
  if (!notes) return;
  const lines = Array.isArray(notes) ? notes : [notes];
  if (typeof slide.addNotes === "function") {
    slide.addNotes(...lines.map((line) => String(line)));
  }
}

function addFrame(slide, title) {
  slide.background = { color: colors.white };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.333, h: 0.68,
    fill: { color: colors.navy }, line: { color: colors.navy }
  });
  slide.addText(title, {
    x: 0.45, y: 0.13, w: 11.8, h: 0.38,
    fontFace: "Calibri", fontSize: 20, bold: true, color: colors.white, margin: 0
  });
  slide.addText("Helix OS on Foundry | Executive Cut | June 2026", {
    x: 0.45, y: 7.18, w: 12.4, h: 0.2,
    fontFace: "Calibri", fontSize: 10, color: colors.gray, margin: 0, align: "right"
  });
}

function addTitle(title, subtitle, notes) {
  const slide = pres.addSlide();
  slide.background = { color: colors.navy };
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.16, h: 7.5,
    fill: { color: colors.mint }, line: { color: colors.mint }
  });
  slide.addText(title, {
    x: 0.7, y: 2, w: 11.6, h: 1.4,
    fontFace: "Calibri", fontSize: 34, bold: true, color: colors.white, margin: 0
  });
  slide.addText(subtitle, {
    x: 0.7, y: 3.45, w: 11.6, h: 0.9,
    fontFace: "Calibri", fontSize: 20, color: colors.sky, margin: 0
  });
  slide.addText("Strategic positioning: Helix as cloud-neutral experience layer for human-agent workflow", {
    x: 0.7, y: 4.5, w: 11.6, h: 0.4,
    fontFace: "Calibri", fontSize: 14, color: colors.sky, margin: 0
  });
  addSpeakerNotes(slide, notes);
}

function addBullets(title, subtitle, bullets, notes) {
  const slide = pres.addSlide();
  addFrame(slide, title);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55, y: 0.92, w: 12.1, h: 0.35,
      fontFace: "Calibri", fontSize: 16, color: colors.slate
    });
  }
  const runs = [];
  bullets.forEach((b) => runs.push({ text: `${b}\n`, options: { bullet: { indent: 20 } } }));
  slide.addText(runs, {
    x: 0.85, y: 1.4, w: 11.8, h: 5.8,
    fontFace: "Calibri", fontSize: 14, color: colors.slate, valign: "top"
  });
  addSpeakerNotes(slide, notes);
}

function addTwoCol(title, leftTitle, leftItems, rightTitle, rightItems, notes) {
  const slide = pres.addSlide();
  addFrame(slide, title);
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.6, y: 1.0, w: 6.1, h: 5.9, rectRadius: 0.08,
    fill: { color: colors.light }, line: { color: "D9E2EC", pt: 1 }
  });
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 6.95, y: 1.0, w: 5.75, h: 5.9, rectRadius: 0.08,
    fill: { color: colors.light }, line: { color: "D9E2EC", pt: 1 }
  });
  slide.addText(leftTitle, {
    x: 0.85, y: 1.18, w: 5.7, h: 0.35,
    fontFace: "Calibri", fontSize: 16, bold: true, color: colors.cobalt
  });
  slide.addText(rightTitle, {
    x: 7.2, y: 1.18, w: 5.3, h: 0.35,
    fontFace: "Calibri", fontSize: 16, bold: true, color: colors.cobalt
  });
  const leftRuns = leftItems.map((b) => ({ text: `${b}\n`, options: { bullet: { indent: 18 } } }));
  const rightRuns = rightItems.map((b) => ({ text: `${b}\n`, options: { bullet: { indent: 18 } } }));
  slide.addText(leftRuns, {
    x: 0.95, y: 1.62, w: 5.55, h: 5.1,
    fontFace: "Calibri", fontSize: 13, color: colors.slate, valign: "top"
  });
  slide.addText(rightRuns, {
    x: 7.3, y: 1.62, w: 5.1, h: 5.1,
    fontFace: "Calibri", fontSize: 13, color: colors.slate, valign: "top"
  });
  addSpeakerNotes(slide, notes);
}

function addTable(title, subtitle, headers, rows, notes) {
  const slide = pres.addSlide();
  addFrame(slide, title);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55, y: 0.92, w: 12.1, h: 0.35,
      fontFace: "Calibri", fontSize: 16, color: colors.slate
    });
  }
  const headerRow = headers.map((h) => ({
    text: h,
    options: { bold: true, color: colors.white, fill: { color: colors.navy }, align: "left", valign: "middle", fontFace: "Calibri", fontSize: 12 }
  }));
  const bodyRows = rows.map((r) =>
    r.map((cell, i) => ({
      text: typeof cell === "string" ? cell : cell.text,
      options: {
        color: typeof cell === "object" && cell.color ? cell.color : colors.slate,
        fill: { color: i === 0 ? colors.light : colors.white },
        align: "left",
        valign: "middle",
        fontFace: "Calibri",
        fontSize: 11,
        bold: i === 0,
        margin: 0.05
      }
    }))
  );
  slide.addTable([headerRow, ...bodyRows], {
    x: 0.45, y: 1.4, w: 12.45,
    colW: headers.map((_, i) => i === 0 ? 3.0 : (12.45 - 3.0) / (headers.length - 1)),
    border: { type: "solid", color: "D9E2EC", pt: 0.5 },
    rowH: 0.42
  });
  addSpeakerNotes(slide, notes);
}

function addPathSlide(title, subtitle, paths, notes) {
  const slide = pres.addSlide();
  addFrame(slide, title);
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55, y: 0.92, w: 12.1, h: 0.35,
      fontFace: "Calibri", fontSize: 16, color: colors.slate
    });
  }
  const colW = 4.0;
  const gap = 0.2;
  const startX = 0.6;
  paths.forEach((p, idx) => {
    const x = startX + idx * (colW + gap);
    const accentColor = p.recommended ? colors.green : (p.warn ? colors.rose : colors.amber);
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: 1.4, w: colW, h: 0.5,
      fill: { color: accentColor }, line: { color: accentColor }
    });
    slide.addText(p.label, {
      x: x + 0.15, y: 1.42, w: colW - 0.3, h: 0.46,
      fontFace: "Calibri", fontSize: 14, bold: true, color: colors.white, valign: "middle"
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: 1.9, w: colW, h: 5.0,
      fill: { color: colors.light }, line: { color: "D9E2EC", pt: 1 }
    });
    slide.addText(p.name, {
      x: x + 0.15, y: 2.0, w: colW - 0.3, h: 0.4,
      fontFace: "Calibri", fontSize: 14, bold: true, color: colors.navy
    });
    slide.addText(p.tagline, {
      x: x + 0.15, y: 2.4, w: colW - 0.3, h: 0.5,
      fontFace: "Calibri", fontSize: 11, italic: true, color: colors.gray
    });
    const runs = p.bullets.map((b) => ({ text: `${b}\n`, options: { bullet: { indent: 14 } } }));
    slide.addText(runs, {
      x: x + 0.2, y: 2.95, w: colW - 0.4, h: 3.0,
      fontFace: "Calibri", fontSize: 10, color: colors.slate, valign: "top"
    });
    slide.addText(`Effort: ${p.effort}`, {
      x: x + 0.15, y: 6.0, w: colW - 0.3, h: 0.3,
      fontFace: "Calibri", fontSize: 10, bold: true, color: colors.slate
    });
    slide.addText(`Verdict: ${p.verdict}`, {
      x: x + 0.15, y: 6.35, w: colW - 0.3, h: 0.45,
      fontFace: "Calibri", fontSize: 11, bold: true, color: accentColor
    });
  });
  addSpeakerNotes(slide, notes);
}

// ───────────────────────────────────────────────────────────
// Slide 1 — Title
// ───────────────────────────────────────────────────────────
addTitle(
  "Helix OS on Palantir Foundry",
  "Treating Foundry as one substrate among many — Snowflake, Databricks, AWS, Foundry",
  [
    "Open with the strategic frame, not the tech question.",
    "Helix's identity: experience layer for human-agent workflow, cloud-neutral by design.",
    "Foundry is a customer environment, not a destination platform.",
    "Total assessment time: ~10 minutes."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 2 — TL;DR
// ───────────────────────────────────────────────────────────
addBullets(
  "1 | Strategic Frame",
  "Helix's identity dictates the answer before we look at Foundry's features",
  [
    "Helix OS is the experience layer for human-agent workflow in regulated pharma — not a data platform.",
    "Helix OS is cloud-neutral by design — it must run against Snowflake, Databricks, AWS-native, and Foundry data substrates with equal fluency.",
    "Therefore Foundry is one substrate among several — not THE substrate. Any path that elevates Foundry to platform-of-record contradicts the strategy.",
    "This frame eliminates re-platforming as a viable option and clarifies the integration shape: a substrate adapter, identical to (and reusable with) the adapters we will need for Snowflake and Databricks.",
    "The deck that follows is therefore a comparison of substrate-adapter strategies, not a Foundry yes/no decision."
  ],
  [
    "Lead with positioning. Foundry is a customer environment, not a strategic destination.",
    "Anchor phrase: 'experience layer, cloud-neutral.' Repeat in close."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 2.5 — Bottom Line Up Front
// ───────────────────────────────────────────────────────────
addBullets(
  "2 | Bottom Line Up Front",
  "One recommended path, one opportunistic, one explicitly off the table",
  [
    "DO build a Foundry substrate adapter (Path A) — generalizable to Snowflake & Databricks. 1–2 months. Unlocks Foundry-installed pharma in 2026.",
    "DO co-deploy inside customer Foundry tenancy (Path B) only when a named enterprise opportunity demands it. 3–4 months per productization.",
    "DO NOT re-platform Helix natively on Foundry (Path C) — violates cloud-neutral strategy, loses experience-layer differentiation, 9–14 months of effort for no strategic gain.",
    "Strategic upside of engaging Foundry: procurement, references, and FedRAMP posture — none of which require us to live inside the walls.",
    "Operating principle: capture Foundry's procurement upside without taking on Foundry's platform lock-in."
  ],
  [
    "Three paths. Path A is the only one that is consistent with strategy.",
    "Path C is now an explicit no, not a 'discouraged' option."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 3 — Side-by-side stack comparison
// ───────────────────────────────────────────────────────────
addTable(
  "2 | Two Stacks at a Glance",
  "Where Helix OS and Foundry overlap, complement, or collide",
  ["Layer", "Helix OS (today)", "Foundry equivalent"],
  [
    ["Data model", "OMOP CDM in SQLite/Turso + lib/domain entities", "Ontology — objects, links, actions, functions (central, non-optional)"],
    ["App shell", "Next.js 16, RSC, 16 persona routes, 622 TSX", "Workshop (low-code) or OSDK React SPA"],
    ["Server logic", "Server Actions, custom orchestrators", "Functions on Ontology (TS/Python) + Actions"],
    ["Agent fabric", "11 platform + 50+ sub-agents, LangGraph, middleware", "AIP Logic + AIP Chatbot Studio (no multi-agent supervisor)"],
    ["LLM inference", "Self-hosted Qwen 35B + Gemma 4 E4B QAT, 181ms–1.2s", "Palantir LLM Gateway → Bedrock/Azure/Vertex + BYOM container"],
    ["AuthN/Z", "Better Auth + custom RBAC", "Foundry SSO + role/marking/purpose-based controls"],
    ["Data integration", "Direct APIs + custom connectors", "Pipeline Builder + virtual tables (zero-copy)"],
    ["Observability", "Langfuse + custom trace middleware", "AIP Observability + AIP Evals"],
    ["Deployment", "Docker Compose on Blackwell + rsync", "Apollo autonomous deployment + Marketplace"]
  ],
  [
    "Most rows: Foundry has a real equivalent.",
    "Agent fabric row is the architectural mismatch — pause here.",
    "LLM inference row is the latency mismatch — pause here too."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 4 — Compatible by replacement
// ───────────────────────────────────────────────────────────
addBullets(
  "3 | What Maps Cleanly (Green Lights)",
  "Foundry has a direct, often stronger, equivalent",
  [
    "OMOP CDM → Ontology object types — Foundry's sweet spot (NCATS N3C is the canonical reference).",
    "Access Agent JIT → Action-type permissions + purpose-based access controls — stronger than Helix today.",
    "Policy Agent rules → Foundry Rules + function-backed actions — runtime upgrade.",
    "Lineage → native Foundry lineage, built into every dataset and object.",
    "Audit & compliance → native immutable audit logs + Marketplace-shippable compliance products.",
    "External literature feeds (PubMed, CT.gov, Cochrane) → external transforms or webhooks — trivial.",
    "Asset marketplace → Foundry Marketplace + Object Explorer — mature.",
    "Net: roughly 40% of Helix functionality has a direct Foundry analog with neutral or positive trade."
  ],
  [
    "Acknowledge: Foundry is genuinely good at the data substrate, lineage, governance, and access control.",
    "This is the honest case for taking Foundry seriously."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 5 — Structurally awkward
// ───────────────────────────────────────────────────────────
addTwoCol(
  "4 | Where Fit Gets Lossy (Yellow Lights)",
  "Helix Component",
  [
    "Persona-themed Next.js UI (16 routes, RSC streaming)",
    "Multi-agent supervisor graphs (LangGraph + AbstractOrchestrator + middleware)",
    "Better Auth + custom session",
    "SQLite local dev loop (npm run dev → hot reload)",
    "Mastra / VoltAgent tier routing (the fast/reasoning split shipped today)",
    "TypeScript monorepo (packages/core/{agents,db,plugins,shell})"
  ],
  "What Breaks on Foundry",
  [
    "OSDK supports client-side React SPA only. No RSC, no Server Actions. App/ router collapses to a single SPA.",
    "Foundry has no first-class multi-agent supervisor. Simulating it = a rewrite, not a port.",
    "Replaced by Foundry SSO (SAML/OIDC). Auth code becomes dead code.",
    "Foundry has no local-dev parity. Dev loop slows materially.",
    "Foundry LLM Gateway abstracts model selection — your tier routing becomes invisible.",
    "Functions are isolated sandboxes — cross-package monorepo imports don't survive."
  ],
  [
    "These are not blockers but they erase recent engineering investment.",
    "Architectural inertia matters: the persona shell and agent topology are the differentiation."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 6 — Hard blockers
// ───────────────────────────────────────────────────────────
addBullets(
  "5 | The Hard Blockers (Red Lights)",
  "What you would have to give up to go all-in on Foundry",
  [
    "Latency: today's 181ms fast tier (Gemma 4 E4B QAT on Blackwell) becomes invisible behind Palantir's LLM Gateway. The migration you shipped THIS WEEK loses its value.",
    "Cost flip: per-request marginal cost goes from $0 (sunk Blackwell hardware) to per-token Palantir pricing for hosted models, or significant BYOM integration overhead.",
    "EASL (Enterprise Agentic Semantic Layer): the Modeling / Context / Memory / Compliance abstraction over the agent fleet has no Foundry analog.",
    "Living Case Workflow pattern (Phase 12 learnings): URL-backed tab state + local workspace signals are Next.js-router-shaped; Workshop & OSDK don't share that mental model.",
    "Sidecar stack (Langfuse, Qdrant, OHDSI Achilles/DQD, Athena UI): each must be re-platformed or kept external.",
    "Strategic lock-in: Foundry is a walled garden. The flexibility you exercised in the Ollama→llama.cpp migration goes away — model availability is Palantir's call, not yours."
  ],
  [
    "Frame the latency point as 'we just chose self-hosting for a reason'.",
    "Frame lock-in as a 'second re-platform' problem — once in, leaving is another rebuild."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 7 — What Foundry actually buys you
// ───────────────────────────────────────────────────────────
addBullets(
  "6 | What Foundry Genuinely Buys You",
  "All four benefits are reachable from outside the platform — via the adapter pattern",
  [
    "Pharma reference pedigree (NCATS N3C, Cleveland Clinic, Tampa General, Concordance, Cardinal Health) → captured by being demonstrably interoperable with Foundry, not by living in it.",
    "Regulatory substrate pre-cleared (FedRAMP High, HIPAA, 21 CFR Part 11, IL5) → captured by deploying Helix into the customer's Foundry-adjacent secure enclave (Path B). Foundry's certification covers the data layer; Helix's deployment posture covers the app layer.",
    "Federated catalog story (Snowflake, Databricks, Unity Catalog, Collibra) → already on Helix's own roadmap as substrate adapters. Foundry is one more entry in the same connector taxonomy, not a special case.",
    "Apollo deployment pipeline → relevant only inside Path B; for Path A we package as a Marketplace product without taking on Apollo as our deployment system.",
    "OSDK + Marketplace distribution → the genuine asymmetric upside. Lets Helix ship into installed Foundry pharma accounts without their procurement team needing to onboard a new vendor.",
    "Conclusion: 4 of 5 benefits are reachable from outside Foundry. Only Marketplace distribution requires we build TO Foundry — and that is exactly what Path A does."
  ],
  [
    "This slide is the pivot: every Foundry benefit can be captured from a cloud-neutral position.",
    "Marketplace distribution is the one asymmetric benefit, and Path A captures it cleanly."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 8 — Three paths
// ───────────────────────────────────────────────────────────
addPathSlide(
  "7 | Three Viable Paths",
  "Recommended, opportunistic, and the trap",
  [
    {
      label: "RECOMMENDED",
      name: "Path A — Substrate Adapter",
      tagline: "Helix as experience layer; Foundry as ONE substrate among Snowflake, Databricks, AWS",
      bullets: [
        "Keep Next.js UI, agent fabric, Blackwell inference unchanged",
        "Add a Foundry adapter in packages/core/db & packages/core/agents — pluggable alongside future Snowflake & Databricks adapters",
        "Push canonical entities (Asset, Policy, AccessRequest, Cohort, Signal, Memo) to customer Ontology via OSDK",
        "Mirror Helix outputs as Foundry Actions for native customer surfaces",
        "Ship as a Helix Marketplace product — distribution into installed Foundry pharma",
        "Reusable substrate-adapter pattern unlocks Snowflake/Databricks customers next"
      ],
      effort: "1–2 months MVP",
      verdict: "BUILD NOW",
      recommended: true
    },
    {
      label: "OPPORTUNISTIC",
      name: "Path B — Co-Deploy",
      tagline: "Helix sidecar inside the customer's Foundry tenancy",
      bullets: [
        "Customer keeps Foundry as system-of-record",
        "Helix runs in their VPC, reads Ontology via OSDK",
        "Writes back via Foundry Actions",
        "Helix UI is primary CDO workspace; Foundry holds the regulatory-grade data layer",
        "Lets customers say 'we are on Foundry' without forcing Helix to re-platform"
      ],
      effort: "3–4 months productized",
      verdict: "ON DEMAND",
      warn: false
    },
    {
      label: "OFF THE TABLE",
      name: "Path C — Full Re-platform",
      tagline: "Rebuild Helix natively on Foundry — contradicts cloud-neutral strategy",
      bullets: [
        "Violates Helix's strategic identity as cloud-neutral experience layer",
        "Forecloses Snowflake, Databricks, and AWS-native customer segments",
        "9–14 months · 6–8 engineers · low–mid 7-figure license",
        "Loses: agent topology, latency edge, Next.js DX, local dev parity",
        "Strategic upside is procurement-shaped; can be captured via Path A at <10% the cost",
        "No customer-funded engagement justifies sacrificing platform neutrality"
      ],
      effort: "9–14 months",
      verdict: "DO NOT PURSUE",
      warn: true
    }
  ],
  [
    "This is the decision slide. Spend the most time here.",
    "Path A is recommended because it captures Foundry's procurement value at the lowest engineering cost.",
    "Path C is a trap because the engineering cost dwarfs the strategic upside unless a customer funds it."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 9 — Migration cost (if Path C is forced)
// ───────────────────────────────────────────────────────────
addTable(
  "8 | Cost & Risk if Path C Were Forced",
  "Order-of-magnitude effort for a full re-platform — for context only",
  ["Workstream", "Effort", "Risk"],
  [
    ["Ontology design (~30–50 object types, OMOP + Helix domain)", "2–3 months · 1–2 ontology engineers", "Low"],
    ["Re-implement 11 platform agents as AIP Chatbots + Logic functions", "4–6 months · 3–4 engineers", "HIGH — no multi-agent supervisor analog"],
    ["Re-implement 16 persona routes as OSDK React SPA(s)", "4–6 months · 2–3 frontend engineers", "Medium — drops RSC/Server Actions"],
    ["Pipeline migration (PubMed, CT.gov, Cochrane, OMOP loaders)", "1–2 months", "Low"],
    ["BYOM (Qwen 35B + Gemma 4 E4B) as container models OR accept Gateway", "1 month + ongoing tuning", "Medium — latency regression near-certain"],
    ["Cutover, parallel-run, customer migration", "2–3 months", "HIGH"],
    ["TOTAL", "9–14 calendar months · 6–8 engineers", "Plus low-to-mid 7-figure USD/year Foundry license"]
  ],
  [
    "Use this slide only if pushed on 'why not just rebuild on Foundry?'",
    "Numbers are deliberately conservative. Actual could be worse."
  ]
);

// ───────────────────────────────────────────────────────────
// Slide 10 — Decision & Asks
// ───────────────────────────────────────────────────────────
addBullets(
  "9 | Recommendation & Next Steps",
  "Adopt the substrate-adapter pattern; Foundry is the first instance",
  [
    "DECISION: Adopt Path A. Build the substrate-adapter pattern with Foundry as the first concrete implementation.",
    "Q3 ask 1: Approve a focused 2-engineer team to scope and ship the Foundry OSDK adapter MVP (1–2 months).",
    "Q3 ask 2: Lock the canonical entity contract (Asset, Policy, AccessRequest, Cohort, Signal, Memo) — this contract is substrate-agnostic and serves Snowflake/Databricks/AWS next.",
    "Q3 ask 3: Sales/BD to identify 2–3 Foundry-installed pharma accounts for adapter pilot.",
    "Q4 ask: Begin scoping the Snowflake & Databricks substrate adapters using the pattern proven on Foundry — operationalizes the cloud-neutral promise.",
    "Conditional ask: Approve Path B (co-deploy) only on a named-deal basis; never as default delivery shape.",
    "Hard guardrail: Path C (re-platform) is off the table. No customer engagement, however lucrative, justifies sacrificing platform neutrality.",
    "Measurable outcome: by end of Q3, demo 'Helix runs on customer Foundry data' AND publish the substrate-adapter spec used to ship Snowflake next."
  ],
  [
    "Close with the strategic spine: substrate-adapter pattern, cloud-neutral, experience-layer-first.",
    "Final framing: 'Helix is the experience layer for human-agent workflow — across every data substrate our customers buy.'"
  ]
);

const outputPath = "/Users/qin.ye/Documents/Projects/Helix/HelixOS/artifacts/helix-foundry-compatibility-executive-deck.pptx";
pres.writeFile({ fileName: outputPath }).then((fileName) => {
  console.log(`Saved: ${fileName}`);
});
