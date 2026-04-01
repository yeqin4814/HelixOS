# Research Notebook UX Redesign (NotebookLM-style) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the Research Notebook into a "Search-First" workspace with NotebookLM-inspired terminology (Topic, Knowledge Base, Synthesis Guide) and a high-focus Search Hub.

**Architecture:** We will shift from a sidebar-based search to a centralized **Discovery Hub**. The left sidebar will manage the **Active Collections** (sources), and the right sidebar will serve as the **Synthesis Guide**, activated only when the Knowledge Base threshold is met.

**Tech Stack:** Next.js 16, Tailwind CSS 4, Framer Motion, Lucide Icons.

---

### Task 1: Terminology & Hook Update
**Files:**
- Modify: `lib/hooks/use-research-data.ts`
- Modify: `types/research.ts`
- Modify: `components/research-notebook/layout/ResearchSidebar.tsx`
- Modify: `components/research-notebook/layout/WorkbenchHeader.tsx`

**Step 1: Update `useResearchData` with new terminology and Knowledge Base logic.**
- Rename Toast messages (Territory -> Topic).
- Add `knowledgeBaseScore` (based on finding count).
- Add `isSynthesisReady` (boolean, count > 3).

**Step 2: Update `types/research.ts` names if necessary.**
- Keep `ResearchCollection` as the internal name but update UI labels.

**Step 3: Commit terminology updates.**

---

### Task 2: Active Collections (Left Sidebar) Redesign
**Files:**
- Modify: `components/research-notebook/layout/ResearchSidebar.tsx`

**Step 1: Shift focus to "Active Collections".**
- Replace the "Evidence Scout" search bar with a "Sources / Active Collections" header.
- Move the search bar to the Main Stage (Task 3).
- Add a prominent "Add Local Documents" button at the top of the sidebar.
- Style source items with a clean, NotebookLM-inspired list view (Title, Type icon).

**Step 2: Commit Left Sidebar update.**

---

### Task 3: Main Stage (Search Center Hub)
**Files:**
- Modify: `components/research-notebook/layout/WorkbenchStage.tsx`
- Modify: `components/research-notebook/ResearchScouter.tsx`

**Step 1: Promote Search to Center Stage.**
- Update `WorkbenchStage.tsx` to render the `ResearchScouter` as the primary view when no results/findings are being actively viewed.
- Implement a "Search Hub" layout in `ResearchScouter`:
  - Centered large input field.
  - Scientific "Search & Discovery" label.
  - Streaming results feed below.

**Step 2: Commit Main Stage redesign.**

---

### Task 4: Synthesis Guide (Right Sidebar)
**Files:**
- Modify: `components/research-notebook/layout/IntelligenceSidebar.tsx`

**Step 1: Rename and Guard Synthesis.**
- Rename "Intelligence Workbench" to "Synthesis Guide".
- Implement `isSynthesisReady` check. If not ready, show a "Knowledge Base Insufficient" state with instructions to "Search and Add Sources" first.

**Step 2: Commit Synthesis Guide update.**

---

### Task 5: Topic Header & Final Orchestration
**Files:**
- Modify: `components/research-notebook/layout/WorkbenchHeader.tsx`
- Modify: `app/research-notebook/page.tsx`

**Step 1: Final UI Polish.**
- Update Header with "Topic" labeling and "Knowledge Base" status indicator.
- Ensure the "Search Hub" -> "Active Collection" flow is seamless.

**Step 2: Final Commit.**
