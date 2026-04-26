# Tech Debt Audit — Helix OS

**Generated**: 2026-04-26
**Status**: Initial Audit
**Coverage**: Full Repo (Monorepo)

## Executive summary
- **1 Critical finding**: Core orchestration logic (`SemanticOrchestrator`) is a stub pending migration, despite "Production Ready" status.
- **3 High findings**: Build artifacts tracked in Git, massive type debt (600+ `any`), and God Components in high-churn routes.
- **4 Medium findings**: HTTP client fragmentation, mixed JS/TS files, hardcoded mock data in production, and documentation drift.
- **Largest debt concentration**: `packages/core/agents` (stubs) and `app/omop-conversion` (complexity).

## Architectural mental model
The system is an AI-powered operating system for CDO governance. It uses a monorepo structure with a clear intent for domain-driven design (`packages/domains`). However, the implementation is currently "hollow" in critical areas — the orchestration layer is partially stubbed out, and the data conversion layer is heavily coupled to the UI. The platform is in a transitional state between a monolithic Next.js app and a modular, agentic infrastructure.

## Findings table

| ID | Category | File:Line | Severity | Effort | Description | Recommendation |
|----|----------|-----------|----------|--------|-------------|----------------|
| F001 | Architectural Decay | `packages/core/agents/src/semantic/semantic-orchestrator.ts:18` | Critical | L | SemanticOrchestrator is a stub returning "Pending LangGraph migration". | Prioritize the LangGraph migration for core cognitive agents. |
| F002 | Dependency & Config | `pptx_build_v2/` | High | S | Massive build artifact directory and slide outputs are tracked in Git. | Add `pptx_build_v2` and `slides/output` to `.gitignore` and remove from index. |
| F003 | Type & Contract | Global | High | L | 672 instances of `any` across `lib/` and `packages/`. | Implement strict linting rules against `any` and start typing agent contexts. |
| F004 | Architectural Decay | `app/omop-conversion/page.tsx:1` | High | M | 510-line God Component managing ingestion, mapping, and agent Roundtable logic. | Extract `AgentBoard`, `MappingLogic`, and `IngestionLogic` into specialized domain hooks or sub-components. |
| F005 | Consistency Rot | `lib/agent/` | Medium | S | Mixed `.ts` and `.js` files (e.g., `nexus-provider.ts` vs `mcp-client.js`). | Consolidate all core logic to TypeScript and remove stale `.js` and `.d.ts` artifacts. |
| F006 | Consistency Rot | Global | Medium | M | Fragmented HTTP clients: `axios` used in agents/adapters, `fetch` used in UI/actions. | Standardize on a single client (prefer `fetch` for Next.js 15+ compatibility) or use a shared wrapper. |
| F007 | Documentation Drift | `README.md:51` | Low | S | README claims Next.js 15, but `package.json` specifies Next.js 16.1.6. | Update documentation to reflect Next.js 16+ status. |
| F008 | Architectural Decay | `app/omop-conversion/page.tsx:17` | Medium | S | Hardcoded mock data imported into a production route. | Move mock data to a dedicated development/test fixture directory. |
| F009 | Architectural Decay | `packages/core/auth/dist/` | High | S | Build artifacts for the auth package are tracked in Git. | Remove `dist/` from Git and ensure it is ignored in all packages. |

## Top 5 "if you fix nothing else, fix these"
1. **F001 — Functionalize SemanticOrchestrator**: The platform's "cognitive substrate" is currently dead code. This breaks the primary value proposition of an "Agentic CDO OS".
2. **F002 & F009 — Cleanup Git Index**: Tracked build artifacts (`pptx_build_v2`, `dist/`) bloat the repo and lead to merge conflicts.
3. **F004 — Decompose OMOP Conversion Page**: This page is the most volatile area of the app (highest churn) and is reaching a complexity threshold that will make future changes extremely risky.
4. **F003 — Type Hardening**: The prevalence of `any` in agentic logic undermines the safety of LLM-to-Tool interactions.
5. **F005 — TypeScript Consolidation**: Having mixed JS/TS in the core `lib/` directory suggests a fragmented build process.

## Quick wins
- [ ] Add `pptx_build_v2` and `slides/output` to `.gitignore`.
- [ ] Delete legacy `.js` files in `lib/agent/` if `.ts` equivalents exist.
- [ ] Update `README.md` to reflect the correct Next.js version.
- [ ] Extract `ConversionSparkline` in `omop-conversion/page.tsx` to a separate file.

## Things that look bad but are actually fine
- **Redundant AI Frameworks**: Both LangChain and AI SDK are present. This is intentional as the app is migrating to LangGraph but still uses AI SDK for simple UI-side chat features.
- **Multiple CSS Paradigms**: Tailwind 4 is the new standard, but some legacy `.css` files remain for Three.js/Mermaid integrations where utility classes are insufficient.

## Open questions for the maintainer
- Is the `SemanticOrchestrator` stub intentional for a demo, or is it a regression?
- Why are build artifacts (`pptx_build_v2`) being committed? Is there a CI/CD process that relies on this?
- Is there a plan to migrate `axios` calls to the standardized `use-agent-query` hook?
