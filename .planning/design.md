# Helix OS Design System & UX Guidelines

**Version:** 2.0
**Last Updated:** 2026-04-27
**Status:** Living Document

---

## 1. Design Philosophy

### 1.1 Core Principles

Helix OS follows a **"Signal-First"** design philosophy — every pixel must serve decision-making. The interface is a **Modern Data Command Center**, not a content viewer.

| Principle | What It Means | Example |
|-----------|--------------|---------|
| **Signal over Noise** | Surface what matters, not what exists | Command Center KPIs with trend arrows, not raw tables |
| **Evidence-Grade Output** | Every claim is traceable to a source | Smart Citation badges on findings, confidence scores |
| **Persona-Centric** | 6 roles, 6 optimized workflows | Scientist gets PICO canvas; Compliance Officer gets audit logs |
| **Zero Latency Feel** | Instant feedback on every interaction | Skeleton loaders, optimistic updates, glassmorphism depth |
| **Governance as Strategy** | Compliance is embedded, not bolted-on | Policy enforcement visible in every data action |

### 1.2 Inspiration Benchmarks

| Reference | What We Learn | What We Improve |
|-----------|--------------|-----------------|
| **Scite.ai** | Smart Citation classification (supporting/contrasting/mentioning) with confidence scores; report pages with paper sections, citation types, year filters; MCP integration for AI tools | Add our multi-agent orchestration layer; integrate with OMOP CDM; add pharma-specific workflows |
| **Perplexity.ai** | AI-first search UX with source-grounded answers; follow-up question suggestions; clean minimal interface | Add enterprise governance; add regulatory-grade output; add multi-agent collaboration |
| **Radix UI** | Accessible, unstyled primitives for composable UI | Our glassmorphism + premium aesthetic overlay |
| **Framer Motion** | Fluid layout transitions, spring physics | Consistent application across all modules |

---

## 2. Design Tokens

### 2.1 Color Palette

```css
/* Primary - Dark Navy Command */
--primary: #22223b (rgb 34, 34, 59)
--primary-foreground: #ffffff

/* Secondary - Slate Accent */
--secondary: #4a4e69 (rgb 74, 78, 105)

/* Accent - Warm Taupe */
--accent: #9a8c98 (rgb 154, 140, 152)

/* Light Accent - Peach */
--light: #c9ada7 (rgb 201, 173, 167)

/* Background */
--bg: #f2e9e4 (rgb 242, 233, 228)
--bg-dark: #0f172a

/* Semantic Colors */
--success: #22c55e (rgb 34, 197, 94)
--warning: #f59e0b (rgb 245, 158, 11)
--danger: #ef4444 (rgb 239, 68, 68)
--info: #3b82f6 (rgb 59, 130, 246)

/* Muted Tokens (WCAG AA compliant) */
--muted-foreground: rgba(100, 100, 120, 0.85)  /* min 60% opacity */
--muted: rgba(240, 240, 245, 0.6)
```

### 2.2 Typography

| Scale | Size | Weight | Font | Usage |
|-------|------|--------|------|-------|
| Display | 42px | 700 | Arial | Cover slides, hero titles |
| H1 | 28px | 700 | Arial | Page titles |
| H2 | 22px | 700 | Arial | Section headers |
| H3 | 18px | 700 | Arial | Subsection headers |
| Body | 12px | 400 | Arial | Default text |
| Body Small | 10px | 400 | Arial | Metadata, labels |
| Data | 9-10px | 400 | Fira Code | Table data, code snippets |
| Caption | 8px | 400 | Arial | Tooltips, footnotes |

### 2.3 Spacing Scale

```
4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px, 96px
```

### 2.4 Border Radius

```
sm: 4px (badges, small elements)
md: 6px (cards, inputs)
lg: 8px (panels, dialogs)
xl: 16px (large containers)
2xl: 32px (organic feel for agent cards)
```

---

## 3. Glassmorphism System

### 3.1 Glass Premium Class

```css
.glass-premium {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}
```

### 3.2 Glass Variants

| Variant | Background | Use Case |
|---------|-----------|----------|
| `glass-premium` | `rgba(255,255,255,0.08)` | Navigation bars, modals |
| `glass-subtle` | `rgba(255,255,255,0.04)` | Card backgrounds |
| `glass-accent` | `rgba(154,140,152,0.15)` | Highlighted panels |
| `glass-dark` | `rgba(15,23,42,0.6)` | Dark mode cards |

### 3.3 Rules

- ALL glass elements must have `backdrop-filter`
- Border opacity must be `0.12` or higher for visibility
- Shadow must use `0 8px 32px rgba(0,0,0,0.12)` minimum
- Never stack more than 2 glass layers

---

## 4. Interaction Design

### 4.1 Hover States

| Element | Hover Effect | Cursor |
|---------|-------------|--------|
| Cards | `translateY(-2px)` + shadow increase | `cursor-pointer` |
| Buttons | Background brightness +10% | `cursor-pointer` |
| Links | Underline + color shift | `cursor-pointer` |
| Tabs | Bottom border + color shift | `cursor-pointer` |
| Metrics | Scale 1.02x | `cursor-pointer` |

### 4.2 Loading States

| Pattern | When to Use |
|---------|------------|
| Skeleton blur | Content placeholders (cards, tables) |
| Spinner (Loader2) | Async operations < 3s |
| Shimmer | Long-running agent tasks > 3s |
| Progress bar | Multi-step processes (ingestion, synthesis) |

### 4.3 Feedback Patterns

| Action | Feedback |
|--------|---------|
| Success | `sonnerToast.success()` + green checkmark |
| Error | `sonnerToast.error()` + red X |
| Warning | `sonnerToast.warning()` + amber icon |
| Agent response | Inline streaming text + citation badges |
| File upload | Progress ring + file list |

### 4.4 Micro-Interactions

| Interaction | Animation |
|------------|-----------|
| Tab switch | Framer Motion layout transition |
| Sidebar toggle | `AnimatePresence` slide |
| Card click | Scale 0.98 press → 1.0 release |
| Agent status change | Pulse animation on status dot |
| Metric change | Count-up animation (framer-motion `useSpring`) |

---

## 5. Component Patterns

### 5.1 Smart Citation Badge (from Scite.ai pattern)

```
[Supporting] [89%] [Contrasting] [12%] [Mentioning] [67%]
```

| Property | Value |
|----------|-------|
| Shape | Pill badge |
| Colors | Supporting: `#22c55e`, Contrasting: `#ef4444`, Mentioning: `#94a3b8` |
| Confidence | Percentage with % symbol, smaller font |
| Interaction | Hover shows citation context excerpt |

### 5.2 Metric Card

```
┌──────────────────────┐
│   87%                │  ← Large value, primary color
│   Quality Score      │  ← Label, muted
│   ▲ +2.4%            │  ← Trend arrow, green/red
└──────────────────────┘
```

| Property | Value |
|----------|-------|
| Min Width | 160px |
| Value Font | 28px, bold |
| Trend Font | 12px, bold |
| Background | Glass or solid `#FFFFFF` |
| Border | 2px semantic color |

### 5.3 Agent Status Indicator

```
[●] Quality Agent    Watchman: Active
```

| Property | Value |
|----------|-------|
| Dot | 8px circle, green = active, amber = processing, red = error |
| Pulse | Animated pulse when processing |
| Label | Agent name, 10px bold |
| Sub-status | Current sub-agent, 9px muted |

### 5.4 Evidence Finding Card

```
┌─────────────────────────────────────────┐
│ [Supporting 93%]  PubMed  2024          │
│  "Study shows significant correlation..."│
│  Authors: Smith et al.                  │
│  Journal: Nature Medicine               │
│  [View Context] [Add to Notebook]       │
└─────────────────────────────────────────┘
```

### 5.5 Source Tray (from Scite.ai report pattern)

```
┌─────────────────────────────────────────┐
│ Paper Sections: Other(116) Methods(8)   │
│ Citation Types: Supporting(1) Mentioning│
│ Year Filter: 2013 - 2026                │
│ Export CSV │ Add to Dashboard            │
└─────────────────────────────────────────┘
```

---

## 6. Layout Patterns

### 6.1 Page Structure

```
┌─────────────────────────────────────────────────────┐
│  Navigation (Glass Premium)                          │
├─────────────────────────────────────────────────────┤
│  Breadcrumbs | Page Title | Actions                 │
├──────────────┬──────────────────────────────────────┤
│              │                                      │
│  Sidebar     │  Main Content Area                   │
│  (Agent      │  - KPI Dashboard                     │
│   Status)    │  - Evidence Grid                     │
│              │  - Synthesis Panel                   │
│              │                                      │
├──────────────┴──────────────────────────────────────┤
│  Status Bar (Agent Queue, Token Usage, Model)       │
└─────────────────────────────────────────────────────┘
```

### 6.2 Grid System

| Context | Columns | Gap |
|---------|---------|-----|
| KPI Dashboard | 4 | 16px |
| Evidence Grid | 3 | 24px |
| Agent List | 1 (single column) | 8px |
| Persona Switcher | 6 | 12px |

### 6.3 Responsive Breakpoints

| Breakpoint | Width | Target |
|-----------|-------|--------|
| Mobile | < 640px | Not supported (enterprise OS) |
| Tablet | 640-1024px | Read-only mode |
| Desktop | 1024-1440px | Full functionality |
| Large | > 1440px | Optimized |

---

## 7. Persona UI Modes

### 7.1 Management Team — Operations Mode

| Element | Design |
|---------|--------|
| Primary View | Executive Command Center |
| KPIs | Quality Score, Risk Assets, SLA Compliance, Value Built |
| Visual | High-contrast cascades, glowing indicators |
| Navigation | Risk Heatmap, Policy Scorecard, Urgent Actions |
| Color Accent | `#4a4e69` (deep navy) |

### 7.2 Operations Lead — Triage Mode

| Element | Design |
|---------|--------|
| Primary View | Quality Center |
| KPIs | Critical Issues, Rules Monitored, Assets Covered |
| Visual | High-density grids, split-pane investigation |
| Navigation | Issue Log, Lineage RCA, Watchman Alerts |
| Color Accent | `#22c55e` (green for health) |

### 7.3 Business User — Discovery Mode

| Element | Design |
|---------|--------|
| Primary View | Data Marketplace |
| KPIs | Available Assets, Access Requests Pending |
| Visual | Novartis Blue (#006A9E) branded "Product Lab" feel |
| Navigation | Faceted Search, Asset Details, Access Requests |
| Color Accent | `#006A9E` (brand blue) |

### 7.4 Business Analyst — Insights Mode

| Element | Design |
|---------|--------|
| Primary View | Insights Engine |
| KPIs | Custom Reports, Predictive Accuracy |
| Visual | Emerald/Slate palette "Decision Board" workspace |
| Navigation | Dashboards, Simulators, ARIMA/Prophet models |
| Color Accent | `#10b981` (emerald) |

### 7.5 Scientist — Research Mode

| Element | Design |
|---------|--------|
| Primary View | Research Notebook |
| KPIs | Findings Count, Synthesis Quality |
| Visual | Deep Purple/Indigo, high-precision scientific visualizations |
| Navigation | Discover, Review, Synthesize tabs |
| Color Accent | `#7c3aed` (purple) |

### 7.6 Compliance Officer — Audit Mode

| Element | Design |
|---------|--------|
| Primary View | Policy Center |
| KPIs | Policy Coverage, Violation Count, Audit Trail |
| Visual | Professional grey/blue, immutable audit trail emphasis |
| Navigation | Access Certification, Policy Versioning, Audit Logs |
| Color Accent | `#64748b` (slate) |

---

## 8. Accessibility Requirements

### 8.1 WCAG 2.1 AA Compliance

| Criterion | Requirement |
|-----------|------------|
| Contrast Ratio | 4.5:1 for normal text, 3:1 for large text |
| Focus Indicators | Visible outline on all interactive elements |
| Keyboard Navigation | Full tab order, Enter/Space activation |
| Screen Reader | ARIA labels on all icons, roles on regions |
| Color Independence | Information conveyed via more than color alone |

### 8.2 Specific Rules

1. **No `text-foreground/40`** — minimum opacity is `60%` for text
2. **All hoverable containers** must have `cursor-pointer`
3. **Icons** must always have `aria-label` or `title`
4. **Color-only indicators** must have text or icon fallback (e.g., Supporting badge has both green color AND "Supporting" text)
5. **Form inputs** must have visible labels (not just placeholders)

---

## 9. Agent UI Patterns

### 9.1 Agent Card

```
┌─────────────────────────────────────────┐
│ ● Quality Agent                          │
│   Watchman: Active                       │
│                                          │
│  Sub-Agents:                             │
│  [Watchman] [Auditor] [Investigator]     │
│  [Diagnostician] [Governor]              │
│                                          │
│  Status: Running 3 tasks                 │
│  [Pause] [View Logs]                     │
└─────────────────────────────────────────┘
```

### 9.2 Agent Chat (Research Notebook)

| Pattern | Behavior |
|---------|---------|
| Streaming | Text appears character-by-character with cursor blink |
| Citations | Inline `[1]` links to source papers |
| Confidence | Each claim shows confidence score badge |
| Follow-up | Suggested next questions below response |
| Error | Graceful degradation with retry button |

### 9.3 Agent Queue

```
Queue: 3 tasks pending
  [1] Literature search - PubMed (in progress)
  [2] Data quality check - OMOP tables (queued)
  [3] Evidence synthesis - Draft CSR (queued)
```

---

## 10. Data Visualization Standards

### 10.1 Chart Library

| Chart Type | Library | Use Case |
|-----------|---------|---------|
| Line/Bar | Recharts | KPI trends, time series |
| Donut/Pie | Recharts | Citation type distribution |
| Force Graph | force-graph | Knowledge graph, entity relationships |
| 3D | Three.js + React Three Fiber | Molecular structures, network topology |
| Flow | React Flow | Protocol canvas, evidence pipeline |
| Diagrams | Mermaid | Architecture diagrams, flowcharts |
| Custom | D3.js | Highly specialized scientific viz |

### 10.2 Chart Design Rules

| Rule | Implementation |
|------|---------------|
| Grid lines | Subtle, `rgba(0,0,0,0.05)` |
| Axis labels | 10px, muted color |
| Data labels | 9px, above/below data points |
| Legend | Top-right, collapsible |
| Tooltip | Glass card, follows cursor |
| Animation | 300ms ease-out on data change |

---

## 11. Anti-Patterns (Do Not Do)

| Anti-Pattern | Why | Fix |
|-------------|-----|-----|
| Emoji as icons | Unprofessional, inconsistent rendering | Use Lucide React icons |
| Hardcoded Tailwind shades (`slate-500`) | Breaks theme switching | Use semantic tokens (`--muted-foreground`) |
| Missing `cursor-pointer` | Dead interaction feel | Add to ALL hoverable containers |
| `\n` in pptxgen text | Text overlaps in PPTX | Use separate text boxes |
| `text-foreground/40` | WCAG AA fail | Minimum `text-foreground/60` |
| Generic colors (`rose-50`, `amber-50`) | Default Tailwind feel | Use curated HSL values |
| Missing `data-testid` | Fragile tests | Add stable locators |
| Stacking >2 glass layers | Performance + visual clutter | Max 2 layers |
| No loading state on async | Perceived brokenness | Always show skeleton/spinner |
| One-size-fits-all UI | Ignores persona needs | Design per persona mode |

---

## 12. Scite.ai Learnings Applied to Helix OS

### 12.1 Smart Citation Pattern → Helix Evidence Grade

Scite classifies citations as **Supporting / Contrasting / Mentioning** with confidence scores. Helix OS extends this:

| Scite Pattern | Helix OS Enhancement |
|--------------|---------------------|
| 3-class citation | 5-class: Supporting, Contrasting, Mentioning, Extending, Refuting |
| Confidence % | Confidence % + Evidence Grade (A/B/C) + Source Reliability Score |
| Single paper report | Multi-paper synthesis report with cross-study analysis |
| Manual dashboard creation | Auto-generated dashboards per therapeutic area |
| Static citation count | Dynamic citation trends with anomaly detection |

### 12.2 Assistant Pattern → Helix Agent Chat

Scite Assistant provides AI answers grounded in research. Helix OS enhances:

| Scite Pattern | Helix OS Enhancement |
|--------------|---------------------|
| Single AI model | 50+ specialized sub-agents |
| General research queries | Pharma-specific: protocol design, causal inference, regulatory compliance |
| Basic source linking | Full citation context with section-level granularity |
| No multi-agent collaboration | Team Orchestrator coordinates parallel agent workflows |
| Single user | Multi-persona, RBAC-gated collaboration |

### 12.3 Search Pattern → Helix Discovery

Scite Search matches on full-text citation statements. Helix OS extends:

| Scite Pattern | Helix OS Enhancement |
|--------------|---------------------|
| Full-text search | Full-text + OMOP CDM schema search + FHIR metadata search |
| Basic filters | 6 search strategies (helix-weighted, clinical-first, impact-factor, etc.) |
| Single source type | Multi-source: PubMed, ClinicalTrials.gov, Cochrane, Snowflake, Databricks |
| No protocol integration | Direct pipeline from search results to Protocol Engine |
| Static results | Real-time citation updates with alert subscriptions |

### 12.4 MCP Pattern → Helix Agent Framework

Scite MCP connects AI tools to scientific literature. Helix OS inverts this:

| Scite Pattern | Helix OS Enhancement |
|--------------|---------------------|
| External AI → Scite data | Internal agents → External data sources |
| ChatGPT/Claude integration | VoltAgent + LangGraph orchestration |
| Single tool connector | 11 platform agents with 50+ sub-agent coordination |
| Basic tool calling | Multi-stage workflows with guardrails, PII detection, budget tracking |
| No enterprise security | RBAC, SSO, audit trails, Part 11 compliance |

---

## 13. Implementation Checklist

### For Every New Component

- [ ] Uses semantic color tokens (not hardcoded shades)
- [ ] Has `cursor-pointer` on all hoverable containers
- [ ] Minimum 60% opacity for text
- [ ] Has `data-testid` attribute
- [ ] Has `aria-label` on all icons
- [ ] Loading state defined
- [ ] Error state defined
- [ ] Keyboard accessible
- [ ] WCAG AA contrast verified
- [ ] Consistent with persona UI mode

### For Every Page

- [ ] Glassmorphism applied to navigation
- [ ] Consistent with persona mode color accent
- [ ] KPIs visible within 2 seconds
- [ ] Agent status visible
- [ ] Breadcrumbs present
- [ ] Export/copy actions available
- [ ] Responsive fallback defined
- [ ] Performance budget met (<200ms render)

---

## 14. Future Research Targets

| Target | What to Research | Why |
|--------|-----------------|-----|
| **Perplexity.ai** | AI search UX, source citation patterns, follow-up suggestions | Complementary to Scite; different AI paradigm |
| **Notion AI** | Block-based editing, slash commands, collaborative features | Research notebook collaboration |
| **Elicit.com** | AI-powered research discovery, table extraction | Evidence discovery workflow |
| **Connected Papers** | Visual citation graph, paper recommendation | Knowledge graph visualization |
| **ResearchRabbit** | Citation tracking, visual discovery | Literature review workflow |
| **PubMed Advanced** | NCBI search syntax, MeSH terms | Search strategy implementation |
