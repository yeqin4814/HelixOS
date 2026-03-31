# Codebase Concerns & Tech Debt - HelixOS

**Last updated:** 2026-03-31T11:29:10Z
**Confidence:** Medium

## Technical Debt

- **Monolithic Pages:** `app/research-notebook/page.tsx` is large (`33.5KB`) and handles UI, layout, state, and interaction logic. It should be refactored into smaller, focused sub-components and specialized hooks.
- **Modularity Gaps:** Some components in `@/components/research-notebook/` have overlapping responsibilities (e.g., `DiscoveryGrid` vs `SynthesisLab`).
- **Styling Overhead:** Some components use long Tailwind classes that could be abstracted into reusable CSS variables or component abstractions for better maintainability.

## Performance & Scalability

- **Large Document Ingestion:** Current `FileIngestionZone` may struggle with very large PDFs/Word docs or multi-document batch uploads in the client-side context.
- **Client-Side Persistence:** `better-sqlite3` for local "Territories" needs careful handling in Vercel/Serverless environments to avoid data loss or inconsistent state between deployments. Use of `libsql/client` (Turso) for distributed persistence is a potential path.
- **Cold Starts:** Heavy use of AI models (Google, OpenAI) may introduce latency during complex meta-synthesis rounds.

## Security & Compliance

- **Evidence Data Segregation:** Native research territories must ensure strict isolation between users in an enterprise multi-tenant configuration.
- **Agent Permissions:** The `TeamOrchestrator` must have hardened boundaries to prevent agents from accessing sensitive clinical data without explicit persona-based authorization.
- **Prompt Injection:** Robust input sanitation is needed in "Discovery Scout" search queries and synthesis meta-prompts.

## Fragile Areas

- **OMOP ETL Transformation:** SQL logic generation is highly dependent on AI accuracy and needs mandatory human-in-the-loop verification (Stage 4).
- **Navigation/Locators:** UI/Test synchronization remains a risk if labels change without corresponding `data-testid` updates.

## Pending TODOs

- High-density knowledge mapping refactor (decoupling types/models).
- Advanced document extraction / OCR for low-fidelity PDFs.
- Standardized logging/observability for agentic activities.
