# Coding Conventions - HelixOS

**Last updated:** 2026-03-31T11:28:53Z
**Confidence:** Medium

## Core Principles

- **Agentic-First:** Design components to be observable and controllable by AI agents (e.g., standardized labels, stable locators).
- **Native Persistence:** Use local SQLite (`better-sqlite3`) for the research workbench to provide "0ms latency" and sandbox capabilities.
- **Modern Data Command:** Premium, information-dense UI using Tailwind CSS 4, Radix UI, and Framer Motion.

## Component Architecture

- **Client vs Server:** Use `"use client"` for interactive workbench components, but prioritize Server Components for static/high-level routing.
- **Modularity:** Large pages (e.g., `app/research-notebook/page.tsx`) should compose smaller sub-components from `@/components/research-notebook/`.
- **State Selection:** Use Zustand for transient UI state and `better-sqlite3` via Server Actions for persistent domain state.

## Styling & Typography

- **Design System:** Use Tailwind CSS 4 utilities for all styling.
- **Color Palette:** Curated, high-contrast "Data Command" aesthetic (Glassmorphism, dark/muted backgrounds with vibrant primary accents).
- **Animations:** Use `framer-motion` for layout transitions and feedback indicators (e.g., `AnimatePresence` for sidebar toggles).

## Error & Feedback Management

- **UI Notifications:** Use `sonner` for toast notifications (`sonnerToast.success`, `sonnerToast.error`).
- **Loading States:** Use `Loader2` (Lucide) for async operations and skeleton/blur-up patterns for content loading.

## Naming Conventions

- **Files:** PascalCase for React components (`DiscoveryGrid.tsx`), camelCase for hooks and utilities (`use-discovery.ts`).
- **Locators:** Use `data-testid` (e.g., `data-testid="step-next"`) to decouple test stability from UI-specific labels.
- **Personas:** Roles are assigned via specific identifiers in state/storage (e.g., `operations_lead`, `biotech_scout`).
