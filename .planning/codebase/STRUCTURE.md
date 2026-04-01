# Project Structure - HelixOS

**Last updated:** 2026-03-31T11:28:44Z
**Confidence:** High

## Directory Layout

```
HelixOS /
├── app / (Next.js App Router)
│   ├── research-notebook / (Core Research Workbench)
│   ├── omop-conversion / (Data Quality Management)
│   ├── evidence-center / (Synthesis Results)
│   ├── layout.tsx (Global navigation and layout)
│   └── page.tsx (Dashboard/Landing Page)
├── components /
│   ├── domain / (Business-specific components)
│   │   ├── agentic-dqm / (OMOP conversion UI)
│   │   └── evidence-center / (Synthesis UI)
│   ├── research-notebook / (Research Workbook components)
│   │   ├── DiscoveryGrid.tsx (Evidence display)
│   │   ├── FileIngestionZone.tsx (Document intake)
│   │   └── SidebarScout.tsx (Agent chat interface)
│   └── ui / (Shadcn/UI primitive components)
├── lib /
│   ├── actions / (Next.js Server Actions)
│   │   └── research / (DB init, synthesis actions)
│   ├── hooks / (Custom React hooks)
│   │   └── use-discovery.ts (Search and discovery)
│   ├── store / (Zustand state management)
│   │   ├── use-column-layout.ts (Workbench state)
│   │   └── use-native-collections.ts (Persistence state)
│   └── utils.ts (Utility functions)
├── scripts / (Database sync and PRD sync scripts)
│   ├── sync-easl-turso.ts
│   └── sync-prd.ts
├── symphony / (Agentic orchestration framework)
│   └── symphony-lab / (Development scripts)
├── tests / (Playwright E2E and unit tests)
│   └── omop-conversion-ralph-loop.test.ts
├── types / (Shared TypeScript definitions)
│   └── research.ts (Findings and collections)
├── .planning / (GSD framework planning artifacts)
├── .ralph / (Ralph autonomous agent task storage)
├── public / (Static assets)
└── (Root) /
    ├── PRD.md (Main requirements document)
    ├── helix.db (Primary SQLite production-like DB)
    └── auth.db (Authentication DB)
```

## Key Locations

| Purpose | Directory Path |
|---------|----------------|
| **Feature Implementation** | `app/` and `components/domain/` |
| **Data Actions** | `lib/actions/` |
| **Domain Types** | `types/` |
| **Agent Logic** | `symphony/` and `.ralph/` |
| **Test Suites** | `tests/` |
| **Configuration** | Root (package.json, tailwind.config, etc.) |
