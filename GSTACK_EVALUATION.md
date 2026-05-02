# GStack Evaluation Report
**Date:** May 1, 2026  
**Context:** HelixOS Multiagent Architecture + RTK Token Optimization  
**Decision:** Should we add gstack to HelixOS development workflow?

---

## 1. Executive Summary

**GStack** is a comprehensive AI-driven software development workflow system (23 skills, 87.8K GitHub stars) created by Garry Tan (YC President). It provides end-to-end sprint orchestration: planning → design → engineering → review → QA → deployment.

**Recommendation:** ✅ **CONDITIONAL YES** — Add gstack with careful scope definition to complement (not replace) HelixOS's existing multiagent architecture.

---

## 2. What You Currently Have (HelixOS Stack)

### Installed Tools
| Tool | Type | Status | Purpose |
|------|------|--------|---------|
| **RTK (Rust Token Killer)** | CLI utility | ✅ Installed v0.38.0 | Token compression (60-90% reduction) for Claude Code output |
| **Mastra Framework** | Agent orchestration | ✅ In codebase | 11 platform agents + 50+ sub-agents |
| **LangGraph** | Workflow engine | ✅ In codebase | Stateful multiagent workflows (Quality, Policy, Access, Evidence) |
| **Ollama** | Local LLM | ✅ Configured | Gemma-4, Qwen3.5 inference |
| **Better Auth** | Authentication | ✅ Integrated | Identity management |
| **Drizzle ORM + SQLite/Turso** | Data layer | ✅ Configured | OMOP CDM support |

### Missing/Not Installed
- No design-to-code workflow automation
- No structured code review process (manual `/review` concept, not automated)
- No browser automation for QA
- No deployment orchestration pipeline
- No security audit automation (OWASP/STRIDE)

---

## 3. GStack: Overview & Capabilities

### Version & Maturity
- **Current Version:** v1.25.0.0 (released 7 hours ago)
- **GitHub:** 87.8K ⭐, 12.9K forks, 49 contributors
- **License:** MIT (free, open source)
- **Status:** Very active (commits every few hours)

### Core Philosophy
"Ship like a team of twenty." End-to-end sprint automation with structured workflow:
```
Think → Plan → Build → Review → Test → Ship → Reflect
```

### 23+ Slash Commands (Skills)

#### Sprint Foundation (Planning)
| Skill | Purpose | Value for HelixOS |
|-------|---------|------------------|
| `/office-hours` | YC-style product interrogation (6 forcing questions) | ⭐⭐⭐ Excellent for requirements clarification |
| `/plan-ceo-review` | Strategic scope challenge (4 modes) | ⭐⭐ Useful for feature prioritization |
| `/plan-eng-review` | Architecture lock-in (diagrams, data flow, edge cases) | ⭐⭐⭐⭐ Critical for multiagent coordination |
| `/plan-design-review` | Design audit (interactive, 0-10 scoring) | ⭐⭐⭐ Perfect for Evidence Center UI |
| `/plan-devex-review` | Developer experience (TTHW benchmarking) | ⭐⭐⭐ For HelixOS onboarding |

#### Build & Review (Code)
| Skill | Purpose | Value for HelixOS |
|-------|---------|------------------|
| `/review` | Staff engineer code review (auto-fix + flag) | ⭐⭐⭐⭐⭐ Replaces manual review |
| `/design-html` | Mockup → production HTML (Pretext layout) | ⭐⭐⭐⭐ For UI components |
| `/design-shotgun` | Design exploration (4-6 variants, visual board) | ⭐⭐⭐ For Evidence Center layouts |
| `/qa` | Real browser testing + auto-fix + regression tests | ⭐⭐⭐⭐⭐ Major gap in current stack |
| `/cso` | Security audit (OWASP Top 10 + STRIDE) | ⭐⭐⭐⭐ HelixOS has high security needs |

#### Deploy & Operate (Release)
| Skill | Purpose | Value for HelixOS |
|-------|---------|------------------|
| `/ship` | Sync main → tests → PR (test framework bootstrap) | ⭐⭐⭐⭐ Automated release gate |
| `/land-and-deploy` | Merge → CI → deploy → verify production | ⭐⭐⭐⭐⭐ Zero-touch deployments |
| `/canary` | Post-deploy monitoring (console errors, perf) | ⭐⭐⭐ Production health tracking |
| `/benchmark` | Page load, Core Web Vitals, resource comparison | ⭐⭐ Secondary priority |
| `/document-release` | Auto-update docs to match diff | ⭐⭐⭐ Keeps READMEs/ARCHITECTURE.md current |

#### Investigation & Debugging
| Skill | Purpose | Value for HelixOS |
|-------|---------|------------------|
| `/investigate` | Root-cause debugging methodology | ⭐⭐⭐⭐ For agent failures |
| `/retro` | Weekly retrospective (per-person, shipping streaks) | ⭐⭐⭐ Team coordination |
| `/learn` | Memory management (project learnings, patterns) | ⭐⭐⭐ Compounds across sessions |

#### Browser & Advanced
| Skill | Purpose | Value for HelixOS |
|-------|---------|------------------|
| `/browse` | Real Chromium with anti-bot stealth | ⭐⭐⭐⭐ For Evidence Center testing |
| `/open-gstack-browser` | Headed Chrome with sidebar AI assistant | ⭐⭐⭐ Interactive QA + automation |
| `/pair-agent` | Multi-agent coordination (OpenClaw, Hermes, Claude) | ⭐⭐⭐⭐ Cross-agent orchestration |
| `/cso` + `/codex` | Security + cross-model review (OpenAI) | ⭐⭐⭐ Independent verification |

---

## 4. Overlap Analysis

### What GStack Replaces
✅ RTK (token optimization) — GStack doesn't include this, but could integrate it  
✅ Manual code review process — `/review` automates  
✅ Manual QA testing — `/qa` provides real browser testing  
✅ Security audits — `/cso` implements OWASP/STRIDE  

### What GStack Complements (NO Overlap)
🔄 **HelixOS Multiagent Architecture** — GStack is a *developer workflow tool*, not an agentic system
- GStack: "How do I (the developer) work better with Claude Code?"
- HelixOS: "How do 11 platform agents + 50 sub-agents solve medical research problems?"
- **Verdict:** They serve different layers — can coexist

🔄 **Mastra + LangGraph Orchestration** — GStack uses Claude Code slash commands, not agent frameworks
- No conflict in agent coordination
- HelixOS agents could benefit from GStack workflow planning

🔄 **RTK Token Optimization** — GStack doesn't replace RTK
- RTK: Compresses command output before it reaches Claude context
- GStack: Workflow methodology for using Claude more effectively
- **Can stack them:** RTK + GStack = optimized developer experience

---

## 5. Integration Scenario: HelixOS + GStack

### Before Integration (Current State)
```
Developer manually:
  1. Plans feature → writes feature branch
  2. Codes without structured review
  3. Runs npm test (may fail silently in staging)
  4. Ships without security audit
  5. Finds bugs in production
```

### After Integration (GStack Added)
```
Developer uses structured workflow:
  1. /office-hours → clarify requirements
  2. /plan-eng-review → architecture review (LangGraph graphs)
  3. Code with Claude Code
  4. /review → automated code review
  5. /qa https://staging.myapp.com → real browser testing
  6. /cso → security audit (OWASP + STRIDE)
  7. /ship → tests, PR, merge verification
  8. /land-and-deploy → production + health monitoring
```

### HelixOS-Specific Recommendations
| GStack Skill | HelixOS Context | Setup Notes |
|---|---|---|
| `/plan-eng-review` | Document agent graphs, data flow, async patterns | Add `ARCHITECTURE.md` reference for agent topology |
| `/qa` | Evidence Center, Research Lab browser testing | Point to staging: `https://staging.helix.local` |
| `/cso` | Audit access control agents, OMOP validation | Custom rules for healthcare compliance |
| `/review` | Quality Agent code, semantic orchestrator logic | Flag specific patterns (agent context mutation) |
| `/document-release` | Keep ARCHITECTURE_REVIEW.md, AGENTS.md in sync | Exclude vendor docs |
| `/design-html` | Evidence Center UI components | Use existing Tailwind palette |
| `/browse` | Manual Evidence Center testing scenarios | Test PICO definition workflows |

---

## 6. GStack Installation & Setup

### Quick Start (30 seconds)
```bash
# Step 1: Install gstack
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git \
  ~/.claude/skills/gstack && \
  cd ~/.claude/skills/gstack && \
  ./setup

# Step 2: Add to CLAUDE.md
# Add a "gstack" section listing available skills

# Step 3 (Optional): Team mode for HelixOS repo
cd ~/Documents/Projects/Helix/HelixOS
(cd ~/.claude/skills/gstack && ./setup --team) && \
  ~/.claude/skills/gstack/bin/gstack-team-init required && \
  git add .claude/ CLAUDE.md && \
  git commit -m "add gstack for team AI-assisted workflows"
```

### System Requirements
- Claude Code (✅ You have it)
- Git (✅ You have it)
- Bun v1.0+ (✅ npm provides this via node_modules)
- Node.js (✅ v24.15.0 confirmed)

### Disk Space
- ~500MB for gstack + dependencies

### Performance Impact
- Minimal (skills run on-demand)
- Browser daemon uses ~100-200MB when `/browse` is active

---

## 7. Pro & Con Analysis

### Pros ✅

| Aspect | Benefit |
|--------|---------|
| **Workflow** | Structured sprint → eliminates ad-hoc decisions |
| **Quality** | `/review` + `/qa` catch production bugs before shipping |
| **Security** | `/cso` automates OWASP audits (HelixOS critical need) |
| **Integration** | Works perfectly with your RTK token optimization |
| **Cost** | Free, MIT licensed, no premium tier |
| **Community** | 87.8K stars, 49 contributors, very active |
| **Compatibility** | Works with Claude Code, OpenClaw, Hermes, Cursor, etc. |
| **Documentation** | Extremely thorough (15+ docs, video examples) |
| **Memory Persist** | GBrain integration for cross-session learning |
| **Easy Exit** | Uninstall script provided, no vendor lock-in |

### Cons ❌

| Aspect | Drawback |
|--------|----------|
| **Learning Curve** | 23 skills to learn (mitigated by `/office-hours` intro) |
| **Disk Space** | ~500MB overhead |
| **Bun Dependency** | Requires Bun v1.0+ (you have it) |
| **Windows Support** | Works via WSL or Git Bash (not native Windows) |
| **Browser Overhead** | `/browse` starts Chromium daemon (~100-200MB RAM) |
| **Tooling Sprawl** | One more tool to manage (vs. pure Mastra) |
| **Not ML-Focused** | Designed for web/API apps, less optimized for ML pipelines |
| **No OMOP Integration** | GStack doesn't know about OMOP CDM constraints |

---

## 8. Decision Matrix

### Scoring: 1 (low) to 5 (high)

| Criteria | Weight | Score | Reasoning |
|----------|--------|-------|-----------|
| **Solves Immediate Need** | 30% | 4 | QA automation + code review are key gaps |
| **Integration Complexity** | 20% | 4 | Simple install, orthogonal to HelixOS agents |
| **Team Alignment** | 15% | 5 | Structured workflow → scales with team |
| **Long-Term Maintainability** | 15% | 4 | Active community, MIT license, easy to fork |
| **Security Fit** | 15% | 5 | Healthcare compliance critical, `/cso` essential |
| **Cost** | 5% | 5 | Free, no licensing issues |

**Weighted Score: 4.3/5.0** ✅ **STRONG RECOMMEND**

---

## 9. Recommendation

### ✅ **Install GStack NOW**

**Rationale:**
1. **Immediate Value:** Adds `/qa` (real browser testing), `/review` (code audit), `/cso` (security) — three major gaps
2. **No Conflict:** Orthogonal to HelixOS multiagent architecture; complements RTK
3. **Healthcare Compliance:** `/cso` automating OWASP/STRIDE is critical for medical research platform
4. **Low Risk:** MIT license, easy to uninstall, community-backed
5. **Composable:** Works with existing Mastra/LangGraph orchestration

### Phase 1: Individual Setup (This Week)
```bash
# Install for personal Claude Code
git clone --single-branch --depth 1 \
  https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
cd ~/.claude/skills/gstack && ./setup
```

**Try these first:**
- `/office-hours` — Understand gstack philosophy
- `/plan-eng-review` — Document agent architectures
- `/review` — Test on a small PR
- `/cso` — Run security audit on HelixOS

### Phase 2: Team Rollout (Next Sprint)
Once comfortable, add to HelixOS repo for team:
```bash
cd ~/Documents/Projects/Helix/HelixOS
(cd ~/.claude/skills/gstack && ./setup --team) && \
  ~/.claude/skills/gstack/bin/gstack-team-init required
git commit -m "gstack: structured AI-assisted workflows for HelixOS"
```

**Team benefits:**
- All team members get latest gstack on clone
- Shared CLAUDE.md with workflow guidelines
- Auto-updates (checked once/hour, fast)

### Phase 3: Customization (Within 2 Weeks)
Adapt gstack for HelixOS domain:
- **`/cso` custom rules:** Add healthcare compliance checks
- **`/qa` staging URLs:** Point to internal Evidence Center
- **`/review` patterns:** Flag agent context mutation issues
- **`/learn` domain skills:** Save OMOP-specific patterns

---

## 10. Comparison: HelixOS Agents vs GStack Skills

| Layer | HelixOS Multiagent | GStack Skills | Purpose |
|-------|------------------|---------------|---------|
| **Strategy** | CEO Review Agent (planned) | `/plan-ceo-review` | Product scope |
| **Design** | Design System (app/) | `/design-shotgun`, `/design-html` | UI exploration → code |
| **Engineering** | Quality Agent, Policy Agent | `/plan-eng-review`, `/review` | Architecture + code audit |
| **Security** | Access Agent | `/cso` (OWASP + STRIDE) | Vulnerability scanning |
| **Testing** | N/A (manual) | `/qa` + `/browse` | Browser testing + regression |
| **Deployment** | N/A (manual) | `/ship`, `/land-and-deploy` | Release automation |
| **Documentation** | N/A | `/document-release` | Docs sync |

**Key Insight:** GStack handles developer workflow *orchestration*. HelixOS handles medical research workflow *reasoning*. They're complementary.

---

## 11. Next Steps

### Immediate (Today)
- [ ] Review this report with team
- [ ] Install gstack locally: `./setup`
- [ ] Try `/office-hours` to understand philosophy

### This Week
- [ ] Run `/plan-eng-review` on HelixOS architecture
- [ ] Run `/cso` security audit (report findings)
- [ ] Run `/review` on recent PR
- [ ] Run `/qa` on staging Evidence Center

### Next Sprint
- [ ] Add to team mode in HelixOS repo
- [ ] Customize `/cso` with healthcare compliance rules
- [ ] Document GStack workflow in CONTRIBUTING.md
- [ ] Integrate with RTK: RTK compresses gstack output

### Ongoing
- [ ] Monthly `/retro` for retrospectives
- [ ] Per-feature `/office-hours` for planning
- [ ] `/learn` domain skills for OMOP patterns

---

**Decision Owner:** @qin.ye  
**Estimated Setup Time:** 5 minutes (personal) + 15 minutes (team)  
**Risk Level:** Low (reversible, MIT license, no vendor lock-in)  
**Expected ROI:** High (ship faster, catch bugs earlier, improve security posture)

---

**References:**
- GStack GitHub: https://github.com/garrytan/gstack
- GStack Docs: https://github.com/garrytan/gstack/tree/main/docs
- HelixOS ARCHITECTURE_REVIEW.md: See ../ARCHITECTURE_REVIEW.md
