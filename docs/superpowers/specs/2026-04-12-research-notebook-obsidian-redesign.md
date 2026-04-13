# Research Notebook UX Redesign: Obsidian-Inspired Three-Column Layout

**Document**: Design Specification  
**Date**: 2026-04-12  
**Status**: Ready for Implementation  
**Scope**: Complete UX redesign of Research Notebook to adopt Obsidian's minimalist three-column paradigm while maintaining core research functionality

---

## 1. Executive Summary

The Research Notebook is being redesigned from a **tab-based full-screen workflow** to a **three-column resizable workspace** inspired by Obsidian's philosophy. This change provides simultaneous visibility of all research phases (Discover, Review, Synthesize), improved spatial organization, and a more professional, minimal aesthetic aligned with scientific research workflows.

**Core Changes**:
- Replace full-screen tabs with persistent three-column layout
- Left sidebar: Notebook navigation (replacing previous modal-driven notebook selector)
- Center workspace: Tabbed interface for Discover, Review, Synthesize phases
- Right sidebar: Conversational agent for hypothesis generation and study design
- All columns resizable with drag-to-resize dividers; width preferences persisted

**Obsidian Alignment**: The layout mirrors Obsidian's three-column workspace (left sidebar + center editor + right properties), adapted for scientific research with an AI agent panel replacing properties.

---

## 2. Overall Layout Architecture

### 2.1 Layout Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│  Platform Navigation (Helix OS Sidebar, Topbar)                    │
├──────────┬────────────────────────────┬──────────────────────────┤
│          │                            │                          │
│  LEFT    │      CENTER                │     RIGHT                │
│ SIDEBAR  │   (Tabbed Workspace)       │   (Agent Panel)          │
│          │                            │                          │
│ Notebooks│ ┌─ Discover Tab            │ ┌─ Synthesis Agent     │
│ Tree     │ ├─ Review Tab              │ │  (Conversational)    │
│          │ └─ Synthesize Tab          │ │                      │
│          │   (Graph/Wiki views)       │ └──────────────────────│
│          │                            │                          │
├──────────┼────────────────────────────┼──────────────────────────┤
│ Collapse │ Resizable Divider          │ Resizable Divider        │
│ Toggle   │ (Drag to adjust width)     │ (Drag to adjust width)   │
└──────────┴────────────────────────────┴──────────────────────────┘
```

### 2.2 Column Hierarchy & Purpose

| Column | Purpose | Default Width | Min/Max Width | Collapsible |
|--------|---------|------------------|---------------|-------------|
| **Left** | Notebook navigation, filtering | 240px | 150px / 400px | Yes (→ 60px icon-only) |
| **Center** | Research workflow (Discover/Review/Synthesize) | Flexible | 400px / — | No |
| **Right** | Conversational synthesis agent | 320px | 280px / 600px | Yes |

### 2.3 Key Principle

**All three columns are equally important and always accessible.** Users control visibility and width based on their workflow preferences. This differs from traditional modal dialogs or hidden panels — discovery, review, and synthesis happen simultaneously.

---

## 3. Left Sidebar: Notebook Navigation

### 3.1 Purpose & Scope

Provide quick, organized access to all notebooks and enable rapid context switching. Replace the previous modal notebook selector with an always-visible tree interface.

### 3.2 Layout & Components

**Header** (16px padding, 56px height)
- Notebook icon (16x16px) + "Notebooks" label (text-sm font-semibold)
- "+" button (hover: bg-muted/50) to create new notebook
- Collapse toggle (< or >) in top-right corner

**Notebook Tree** (scrollable area)
- List of all notebooks sorted by recency (configurable)
- Folder nesting support (future enhancement)
- Current/active notebook: subtle background highlight (bg-primary/10)
- Metadata badge per notebook: finding count (small badge, text-xs)
- Row height: 32px (compact, Obsidian-like)
- Right-click context menu:
  - Rename
  - Delete (with confirmation)
  - Duplicate
  - Archive
  - Move to folder (future)

**Quick Filters** (collapsible section, border-t border-border/50)
- "All Findings" → Shows aggregated view of all evidence across notebooks
- "Pinned" → User-favorited notebooks
- "Recent" → Last 5 accessed notebooks

**Footer** (16px padding)
- Settings icon (configure sidebar behavior, sort order)
- Collapse/expand toggle

### 3.3 Visual Design

- **Background**: `bg-muted/5` (very subtle, doesn't compete with content)
- **Borders**: `border-r border-border/50` (quiet vertical divider)
- **Text**: `text-sm` for notebook names, `text-xs text-muted-foreground` for metadata
- **Hover**: `hover:bg-muted/30` on notebook rows
- **Active**: `bg-primary/10 border-l-2 border-primary` for current notebook
- **Collapse affordance**: Icon changes visually (< vs >), full collapse animates smoothly to 60px width

### 3.4 Interaction Model (Mouse-Primary)

- **Click notebook name** → Activate notebook, switch to center workspace
- **Right-click** → Context menu (rename, delete, etc.)
- **Drag notebook** (future): Reorder within list
- **Hover**: Shows subtle row highlight + quick action icon (e.g., context menu icon)
- **Click "+"** → Opens "New Notebook" dialog
- **Click collapse toggle** → Animates left sidebar to 60px (icon-only mode)
- **Hover in icon-only mode** → Tooltip shows notebook name

### 3.5 State & Persistence

- Active notebook stored in `useWorkbenchState` → `activeNotebookId`
- Collapse state persisted: `localStorage.researchNotebook.leftSidebarCollapsed`
- Width preference persisted: `localStorage.researchNotebook.columnWidths.left`

---

## 4. Center Workspace: Tabbed Interface

### 4.1 Purpose & Scope

Primary research work area where users discover evidence, review findings, and synthesize knowledge. Organized into three workflow tabs with flexible internal views.

### 4.2 Tab Structure

**Tab Bar** (top of center panel)
- Three main tabs: `Discover` | `Review` | `Synthesize`
- Active tab: `border-b-2 border-primary text-foreground` (Obsidian-like underline)
- Inactive tab: `text-muted-foreground` (reduced emphasis)
- Tab height: 44px (header area includes padding)
- Optional secondary tabs (e.g., multiple graph views) can open within a tab
- Secondary tabs have close buttons (x icon)

### 4.3 Discover Tab

**Purpose**: Find, ingest, and collect research evidence.

**Layout**:
- **Header section** (border-b border-border/50 bg-background/60 backdrop-blur-sm px-8 py-6)
  - Search/ingestion bar: "Search PubMed, upload files, add notes..."
  - Tabs for "Scout Results" | "Uploaded Files" | "Native Notes"
  - Clear/filter buttons (compact)

- **Content area** (scrollable)
  - Grid of finding cards (3 columns on desktop, responsive)
  - Finding card height: 180px (compact, showing title + snippet + metadata)
  - Hover actions: "Add to Notebook" button, "Preview" link
  - Selection: checkbox on card top-left (or click card to select)
  - Bulk action bar (appears when findings selected): "Add X to Notebook" button

### 4.4 Review Tab

**Purpose**: Examine collected evidence, organize findings, annotate notes.

**Layout**:
- **Sources tray** (optional, toggleable)
  - List of all findings in current notebook
  - Click finding → scrolls to it in main area / shows details
  - Metadata: type badge (finding/note), date, source

- **Main content area**
  - Findings listed or gridded (user preference)
  - Each finding shows: title, snippet, metadata, edit/delete buttons
  - Native notes section (separate): user-written research notes
  - Edit interface: click to expand finding → shows full content + annotation area
  - Bulk actions: Select multiple → Delete, Move, Tag

### 4.5 Synthesize Tab

**Purpose**: View synthesized knowledge, visualize entity relationships, trigger AI synthesis missions.

**Layout**:
- **View toggle buttons** (top-right of content area)
  - "Knowledge Graph" (network visualization)
  - "Wiki Surface" (compiled synthesis sections)

- **Knowledge Graph view**
  - Interactive graph of entities and relationships
  - Nodes: finding entities, synthesis concepts
  - Edges: semantic relationships
  - Hover node → shows brief description
  - Click node → highlights connected relationships
  - Pinch-to-zoom, drag-to-pan (on touch devices)

- **Wiki Surface view**
  - Compiled wiki sections generated by synthesis agents
  - Section card: title, type badge (SUMMARY, PROFILE, SOP, INSIGHT), snippet
  - Click section → expands to full content
  - Agent actions: "Re-synthesize", "Merge with section", "Delete"
  - Synthesis triggers: "Run Librarian" button (starts new synthesis mission)

### 4.6 Visual Design (Center Workspace)

- **Background**: `bg-background` (standard, no special styling)
- **Borders**: Subtle divider below tab bar: `border-b border-border/50`
- **Text**: Reduced visual hierarchy from current design:
  - Tab labels: `text-sm font-semibold`
  - Section titles: `text-lg font-bold`
  - Body text: `text-sm` (not text-base)
  - Metadata: `text-xs text-muted-foreground`
- **Spacing**: Tighter than current design:
  - Grid gaps: 12px (not 20px)
  - Card padding: 12px (not 16px)
  - Section margins: 8px (not 12px)
- **Cards**: Subtle borders `border border-border/30`, minimal shadow, no aggressive styling

### 4.7 State & Persistence

- Active tab: `useWorkbenchState` → `activeTab` (discover/review/synthesize)
- Tab scroll position: Stored per tab to restore on switch
- Grid layout preference: `localStorage.researchNotebook.tabLayouts`

---

## 5. Right Sidebar: Conversational Agent Panel

### 5.1 Purpose & Scope

Provide real-time AI assistance for formulating scientific output. The agent leverages synthesized knowledge to help users generate hypotheses, design studies, and explore research ideas.

### 5.2 Layout & Components

**Header** (16px padding, 56px height)
- Agent avatar/icon (24x24px)
- Agent name: "Research Assistant" (text-sm font-semibold)
- Mode selector (dropdown): "Research Assistant" | "Study Designer" | "Hypothesis Generator"
- Context label: "Notebook: [Active Notebook Name]" (text-xs text-muted-foreground)

**Chat Interface** (scrollable message area)
- Message history with bottom alignment (new messages appear at bottom)
- User messages: aligned right, `bg-primary text-primary-foreground` (bubble style)
- Agent messages: aligned left, `bg-muted` (bubble style)
- Markdown rendering in agent responses (bold, italics, lists, code blocks)
- Citation badges: small labels like "[Finding 1]", "[Synthesis: Wiki-Section-1]" (clickable → highlight in notebook)
- Scroll behavior: Auto-scroll to new message when user sends; manual scroll up to read history

**Input Area** (expandable, sticky at bottom)
- Textarea: "Ask me to analyze findings, suggest study designs, generate hypotheses..."
- Send button (icon: paperplane or "Send")
- Quick action buttons (row of preset prompts, text-xs):
  - "Analyze Findings"
  - "Suggest Study Design"
  - "Generate Hypothesis"
  - "Brainstorm Ideas"
  - (Configurable per mode)

**Footer** (8px padding)
- Clear history button (icon: trash, confirmation dialog)
- Export conversation button (icon: download, menu: Markdown | PDF)
- Collapse toggle (> icon, collapses right sidebar)

### 5.3 Visual Design (Right Sidebar)

- **Background**: `bg-muted/5` (matches left sidebar, quiet)
- **Borders**: `border-l border-border/50` (quiet vertical divider)
- **Chat bubbles**: 
  - User: `bg-primary text-primary-foreground rounded-2xl px-4 py-2`
  - Agent: `bg-card border border-border/30 rounded-2xl px-4 py-2`
- **Text**: 
  - User message: `text-sm`
  - Agent message: `text-sm` with markdown styling
  - Input placeholder: `text-muted-foreground text-sm`
- **Spacing**: 
  - Message gap: 8px
  - Padding: 12px (top/bottom/sides of message container)
  - Input area: 12px padding all sides

### 5.4 Interaction Model (Mouse-Primary)

- **Click in input area** → Focus textarea, ready to type
- **Type message** → Textarea auto-expands (up to max-height, then scroll)
- **Click "Send"** → Submit message, show loading state on agent response
- **Click quick action button** → Pre-fills input with suggested prompt (user can edit before sending)
- **Hover citation badge** → Highlight corresponding finding in notebook view (if visible in center)
- **Click citation badge** → Scroll center workspace to that finding
- **Click "Export"** → Menu with Markdown/PDF options, triggers download
- **Click "Clear"** → Confirmation dialog → Clears all messages
- **Click collapse toggle** → Right sidebar animates to collapsed state (hidden)

### 5.5 Agent Modes (Configurable)

Each mode configures quick-action buttons and agent system prompt:

| Mode | Quick Actions | Agent Focus |
|------|---------------|-------------|
| **Research Assistant** | Analyze Findings, Identify Gaps, Suggest Papers | General research support |
| **Study Designer** | Suggest Study Design, Define Endpoints, Plan Timeline | Study design & methodology |
| **Hypothesis Generator** | Generate Hypothesis, Test Prediction, Explore Alternatives | Scientific hypothesis formation |

### 5.6 State & Persistence

- Agent mode: `useWorkbenchState` → `agentMode` (stored in localStorage)
- Chat history: Stored per notebook in SQLite (or temporary in memory during session)
- Collapse state: `localStorage.researchNotebook.rightSidebarCollapsed`
- Width preference: `localStorage.researchNotebook.columnWidths.right`

---

## 6. Resizable Dividers & Responsive Behavior

### 6.1 Desktop Layout (> 1024px width)

**Three-column layout always visible:**
- Left sidebar: 150px–400px (default 240px)
- Center workspace: minimum 400px, flexible
- Right sidebar: 280px–600px (default 320px)
- Dividers positioned between columns, draggable with `cursor: col-resize`

**Drag interaction:**
- Hover over divider → cursor changes to `col-resize`
- Click + drag → smooth real-time column width adjustment
- Min/max constraints enforced (columns don't collapse past minimums)
- Double-click divider → reset to default width
- Debounced resize event (updates every 50ms) for smooth performance

**Width persistence:**
- User's column widths stored in `localStorage.researchNotebook.columnWidths`
- Format: `{ left: 240, right: 320 }`
- On page load: Restore user's previous widths (or defaults if none saved)

### 6.2 Tablet Layout (768px–1024px width)

**Two-column visible by default (Left + Center):**
- Right sidebar collapses off-screen (overlay mode) or hidden
- Right sidebar toggle button in center workspace header: "Show Agent" / "Hide Agent"
- When right sidebar shown: Overlays on top of center content (drawer-style, 320px wide)
- Left sidebar collapses more aggressively (may go to 60px icon-only sooner)
- Touch-friendly drag handles on dividers (larger hit targets)

### 6.3 Mobile Layout (< 768px width)

**Single column with drawer navigation:**
- Left sidebar collapses to drawer (off-screen, slide-in on menu button)
- Center workspace takes full width
- Right sidebar in bottom sheet or modal toggle
- Horizontal layout considered but less practical for research work
- (Note: Research notebooks are primarily desktop-first; mobile is nice-to-have)

### 6.4 Visual Design of Dividers

- **Appearance**: Thin vertical line `border-r border-border/30`, 1px wide
- **Hover**: `bg-border/50` background appears (4px wide area) with `cursor: col-resize`
- **Active drag**: `bg-primary/30` to show active state
- **No aggressive styling**: Minimal visual impact, blends into background

---

## 7. Component Refactoring & Implementation Structure

### 7.1 Components to Create/Refactor

| Component | Status | Purpose |
|-----------|--------|---------|
| `ResearchWorkspace` | NEW | Wraps entire three-column layout, manages column widths & state |
| `NotebookSidebar` | REFACTOR | Enhanced version of current ResearchSidebar, notebook tree view |
| `DiscoverTab` | REFACTOR | Adapt to new center workspace layout (already exists, minor updates) |
| `ReviewTab` | REFACTOR | Adapt to new center workspace layout (already exists, minor updates) |
| `SynthesizeTab` | REFACTOR | Adapt to new center workspace layout (already exists, minor updates) |
| `AgentPanel` | NEW | Conversational chat interface for right sidebar |
| `ResizableDivider` | NEW | Draggable column divider with width constraints |
| `TabBar` | NEW | Unified tab switching for center workspace |
| `FindingCard` | REFACTOR | Compact version for new grid (reduce whitespace) |

### 7.2 State Management Updates

**Add to `useWorkbenchState` hook:**
```typescript
{
  // Layout state
  columnWidths: { left: 240, right: 320 },
  leftSidebarCollapsed: false,
  rightSidebarCollapsed: false,
  activeTab: 'discover' | 'review' | 'synthesize',
  
  // Agent state
  agentMode: 'Research Assistant' | 'Study Designer' | 'Hypothesis Generator',
  agentMessages: Message[],
  
  // View preferences
  tabLayouts: { discover: 'grid', review: 'list', synthesize: 'graph' }
}
```

**Persist to localStorage:**
- Key: `researchNotebook.layout`
- Includes: columnWidths, collapse states, activeTab, view preferences

### 7.3 CSS/Styling Approach

**Tailwind adjustments:**
- Reduce default padding/margin throughout
- Create utility class `.text-label` for compact list labels
- Create `.interactive-row` for hoverable rows with consistent styling
- Use `group` and `group-hover:` for reveal patterns (e.g., action buttons on hover)

**Responsive breakpoints:**
- Use existing Tailwind breakpoints (sm, md, lg, xl)
- `lg:grid-cols-3` for three-column, `md:grid-cols-2` for two-column, `sm:flex sm:flex-col` for mobile

---

## 8. Interaction Model & Mouse-Primary Design

### 8.1 Core Interactions (Mouse-Primary)

**Notebook Selection**
- Click notebook in left sidebar → Activate it (change active state, highlight)
- Center workspace updates to show that notebook's data

**Tab Switching**
- Click tab label (Discover/Review/Synthesize) → Switch tabs instantly
- No animation (instant visual feedback preferred)
- Scroll position in previous tab preserved

**Column Resizing**
- Hover over divider → `cursor: col-resize`
- Click + drag divider left/right → Adjust column width in real-time
- Release → Width persisted to localStorage
- Double-click divider → Reset to default width

**Collapse Toggles**
- Click `<` icon in left sidebar header → Animate collapse to 60px (icon-only)
- Click `>` icon in collapsed sidebar → Expand back to 240px
- Same for right sidebar
- No other keyboard requirement

**Finding Interactions** (Discover/Review tabs)
- Click finding card → Select (highlight, checkbox if using checkboxes)
- Hover finding → Show quick action buttons (Add, Preview, Remove)
- Click "Add" button → Confirm add to notebook (or instant if configured)
- Click finding title → Preview or expand details

**Agent Interactions**
- Click in textarea → Focus for typing
- Type message → Send with Enter key or click Send button
- Click quick-action button → Pre-fill textarea with suggested prompt
- Scroll message history → Natural scroll behavior
- Click citation badge → Highlight/scroll to source finding

### 8.2 Hover & Affordance Design

- **All clickable elements**: Show `cursor: pointer`
- **Dividers**: Show `cursor: col-resize` on hover
- **Draggable items**: Show `cursor: grab` normally, `cursor: grabbing` during drag
- **Hover states**: Subtle background shift (`hover:bg-muted/30` for rows, `hover:bg-primary/10` for buttons)
- **Disabled states**: `opacity-50 cursor-not-allowed`

### 8.3 Touch/Responsive Adjustments

- **Tablet**: Larger touch targets (min 44x44px), wider drag handles for dividers
- **Mobile**: Drawer-based navigation, bottom sheet for right sidebar, full-width center
- **No hover on touch**: Use focus states and selection instead of hover

---

## 9. Visual Design & Aesthetic Alignment

### 9.1 Typography & Spacing

**Reduce visual noise:**
- Remove large hero heading sizes from current design
- Tab labels: `text-sm font-semibold` (Obsidian-like)
- Notebook names: `text-sm` (clean, not bold)
- Body text: `text-sm` (not text-base)
- Metadata/hints: `text-xs text-muted-foreground`

**Spacing refinement:**
- Grid card gaps: 12px (from 20px)
- Card padding: 12px (from 16px)
- Section margins: 8px (from 12px+)
- List item height: 32px (from 40-48px)
- This creates a more compact, professional aesthetic

### 9.2 Color & Contrast

**Subtle, professional palette:**
- Sidebars: `bg-muted/5` (very slight contrast, doesn't demand attention)
- Active states: `bg-primary/10` for background, `border-primary` for accent
- Hover: `bg-muted/30` (sufficient contrast for interaction feedback)
- Inactive text: `text-muted-foreground` (reduced emphasis)
- Dividers: `border-border/30` (subtle, not aggressive)

**Match Helix OS theme system:**
- Respect light/dark mode preferences
- Use existing color tokens (primary, muted, background, etc.)
- No new custom colors; work within the design system

### 9.3 Borders & Shadows

**Obsidian-inspired minimalism:**
- Minimal drop shadows (use subtle `shadow-sm` only on elevated components)
- Thin borders: `1px` dividers in `border-border/30` color
- Flat design: Avoid large drop shadows or gradients
- Use subtle background shifts instead of shadows for depth

### 9.4 Icons

- **Icon set**: Lucide (consistent with existing codebase)
- **Icon size**: 16-18px (smaller than current, less prominent)
- **Icon positioning**: Always paired with text labels (except in icon-only sidebar mode)
- **Hover behavior**: Icon color slightly lightens or darkens on hover

---

## 10. Accessibility & Inclusive Design

### 10.1 Keyboard Navigation

**Primary interaction is mouse, but keyboard support included:**
- Tab key navigates through interactive elements (buttons, links, inputs)
- Escape key closes any open menus or modals
- Focus indicators visible on all interactive elements
- ARIA labels on all buttons (especially icon-only buttons)

### 10.2 Screen Reader Support

- Semantic HTML: `<nav>` for sidebar, `<main>` for center, proper heading hierarchy
- ARIA roles: `tablist`, `tabpanel` for tab interface
- ARIA labels: All icon buttons have labels or titles
- Message announcements: Agent responses announced to screen readers

### 10.3 Color Contrast

- All text meets WCAG AA contrast ratio (4.5:1 for body, 3:1 for large text)
- Interactive elements distinguishable by shape, not just color
- Hover/focus states visible at all times

---

## 11. Implementation Phases & Rollout

### Phase 1: Layout Infrastructure (Week 1-2)
- Create `ResearchWorkspace` component with three-column structure
- Implement `ResizableDivider` component with drag logic
- Update `useWorkbenchState` to manage column widths and layout state
- Set up localStorage persistence

### Phase 2: Sidebar Components (Week 2-3)
- Create `NotebookSidebar` with tree view
- Add collapse/expand functionality
- Implement context menu (rename, delete, etc.)
- Style according to design spec

### Phase 3: Center Workspace Tabs (Week 3-4)
- Create `TabBar` component
- Adapt existing `DiscoverTab`, `ReviewTab`, `SynthesizeTab` to new layout
- Refactor card components for compact sizing
- Test tab switching and state preservation

### Phase 4: Agent Panel (Week 4-5)
- Create `AgentPanel` component with chat interface
- Implement message history display
- Add quick-action buttons and mode selector
- Integrate with synthesis agent backend

### Phase 5: Styling & Polish (Week 5-6)
- Apply visual design across all components
- Reduce padding/margins for compact aesthetic
- Test responsive layouts (tablet, mobile)
- Refine hover states and interactions
- Test light/dark mode rendering

### Phase 6: Testing & Launch (Week 6-7)
- E2E testing (tab switching, column resizing, state persistence)
- User testing (workflow validation)
- Performance testing (smooth resizing, no jank)
- Accessibility testing (keyboard nav, screen readers)
- Launch to production

---

## 12. Success Criteria

### Functional
- ✅ Three columns render correctly on desktop (> 1024px)
- ✅ Dividers drag smoothly without lag (debounced resize)
- ✅ Column widths persist across page reloads
- ✅ Tab switching is instant and preserves scroll position
- ✅ Notebook selection updates center workspace
- ✅ Agent panel receives messages and responds
- ✅ Responsive behavior works on tablet/mobile

### Aesthetic
- ✅ Visual design matches Obsidian minimalism (compact, clean, professional)
- ✅ Typography hierarchy is clear but not overwhelming
- ✅ Spacing is tighter than current design (12px gaps, 32px list items)
- ✅ Colors are subtle and professional (muted, not vibrant)
- ✅ Light and dark mode rendering is correct

### UX & Workflow
- ✅ Users can see Discover, Review, and Synthesize simultaneously
- ✅ Notebook switching is quick and intuitive
- ✅ Agent assistance is accessible without modal dialogs
- ✅ Column resizing is natural and non-intrusive
- ✅ No keyboard requirement (mouse-primary interaction model)

### Performance
- ✅ Page load time < 2s (with data)
- ✅ Tab switch latency < 100ms (instant feel)
- ✅ Divider drag fps > 60 (smooth animation)
- ✅ No memory leaks (localStorage limited to reasonable size)

---

## 13. Edge Cases & Known Constraints

### 13.1 Constraint: Platform Navigation Integration

The Research Notebook lives within Helix OS's main navigation framework. The design assumes:
- Top-level platform topbar/sidebar is always visible
- Research Notebook layout occupies the remaining space
- No conflicts with platform navigation (colors, keyboard shortcuts, etc.)

### 13.2 Edge Case: Very Small Screens

On screens < 768px, the three-column layout doesn't work. Fallback to drawer navigation:
- Left sidebar becomes a navigation drawer (hamburger menu)
- Center takes full width
- Right sidebar in bottom sheet or modal

This is lower priority (research is desktop-first), but should degrade gracefully.

### 13.3 Edge Case: Empty Notebook

When no notebook is selected or notebook has no data:
- Center workspace shows empty state (helpful message + quick action buttons)
- Sidebars remain visible (ready for new notebook selection)
- Agent panel shows welcome message

### 13.4 Edge Case: Wide Screens (> 1600px)

On very wide screens, users may want all columns expanded. Min/max width constraints allow up to 600px for both sidebars, but center should never be < 400px. Users control the balance via drag.

---

## 14. Design Rationale & Decisions

### Why Three Columns Instead of Tabs?

**Tabs** (current approach):
- Pro: Clean, focused interface
- Con: Can't see discover results and synthesis simultaneously
- Con: Context switching (clicking tabs loses spatial continuity)

**Three columns** (new approach):
- Pro: Holistic research view (all phases visible at once)
- Pro: Scientific workflows benefit from simultaneous reference
- Pro: Aligns with Obsidian's proven spatial organization
- Con: More visual complexity (mitigated by minimalist styling)

### Why Obsidian-Inspired?

Obsidian's design philosophy is proven for knowledge work:
1. **Minimalist**: Quiet interface doesn't distract from content
2. **Spatial**: Three-column layout is intuitive and memorable
3. **Flexible**: Resizable columns adapt to different working styles
4. **Professional**: Compact, professional aesthetic suits scientific work
5. **Proven**: Thousands of researchers use Obsidian for knowledge management

### Why Mouse-Primary (Not Keyboard-Primary)?

- Research work is primarily visual (graphs, grids, comparisons)
- Mouse interaction is intuitive for resizing columns, clicking findings, clicking tabs
- Keyboard shortcuts are a secondary power-user feature, not primary navigation
- Reduces cognitive load (one interaction model to learn)

---

## 15. Future Enhancements

Not in scope for this redesign, but planned for future iterations:

1. **Command Palette** (optional): Cmd+K to quickly search/navigate notebooks
2. **Drag-to-Reorder**: Reorder notebooks by dragging in left sidebar
3. **Tabs Within Tabs**: Open multiple synthesis views simultaneously (secondary tabs)
4. **Persistent Workspace**: Save/load different column configurations (e.g., "Discovery Mode" vs. "Writing Mode")
5. **Graph Interactivity**: Hover/click nodes to inspect details, drag to reposition
6. **Export Synthesis**: Generate publication-ready documents from wiki sections
7. **AI Training**: Fine-tune synthesis agent on user's research corpus
8. **Collaborative Mode**: Multi-user editing of notebooks (via Helix OS platform)

---

## 16. Glossary & Terms

- **Workspace**: The full three-column layout (left + center + right)
- **Column**: One of the three vertical panels (left sidebar, center, right sidebar)
- **Divider**: The draggable vertical line between columns
- **Tab**: One of the three workflow phases (Discover/Review/Synthesize) in center column
- **Collapse**: Hide sidebar to icon-only mode (60px width)
- **Overlay**: Right sidebar in tablet view, appears on top of center content
- **Ephemeral**: Temporary UI state not persisted to localStorage
- **Semantic**: Related to meaning or relationships (e.g., semantic relationships between entities)

---

## 17. Document History

| Version | Date | Author | Change |
|---------|------|--------|--------|
| 1.0 | 2026-04-12 | Design Team | Initial spec: Three-column Obsidian-inspired redesign |

---

**END OF SPECIFICATION**

---

## Appendix A: Component Prop Examples

### ResearchWorkspace
```typescript
interface ResearchWorkspaceProps {
  activeNotebookId: string | null
  onNotebookSelect: (id: string) => void
  onTabChange: (tab: 'discover' | 'review' | 'synthesize') => void
}
```

### NotebookSidebar
```typescript
interface NotebookSidebarProps {
  notebooks: ResearchNotebook[]
  activeNotebookId: string | null
  isCollapsed: boolean
  onCollapse: (collapsed: boolean) => void
  onSelect: (id: string) => void
  onContextMenu: (id: string, action: string) => void
}
```

### AgentPanel
```typescript
interface AgentPanelProps {
  notebookId: string | null
  mode: 'Research Assistant' | 'Study Designer' | 'Hypothesis Generator'
  onModeChange: (mode) => void
  messages: Message[]
  onSendMessage: (content: string) => void
  isCollapsed: boolean
  onCollapse: (collapsed: boolean) => void
}
```

### ResizableDivider
```typescript
interface ResizableDividerProps {
  position: 'left' | 'right'
  onResize: (newWidth: number) => void
  minWidth: number
  maxWidth: number
}
```

---

## Appendix B: Responsive Breakpoints

| Breakpoint | Screen Width | Layout | Note |
|------------|--------------|--------|------|
| Desktop | > 1024px | Three columns | Primary experience |
| Tablet | 768px–1024px | Two columns (left + center, right overlay) | Right sidebar toggleable |
| Mobile | < 768px | Single column + drawer | Left sidebar as drawer, right in bottom sheet |

---

## Appendix C: Storage Schema

### localStorage Keys

```json
{
  "researchNotebook.columnWidths": {
    "left": 240,
    "right": 320
  },
  "researchNotebook.collapseStates": {
    "left": false,
    "right": false
  },
  "researchNotebook.activeTab": "discover",
  "researchNotebook.agentMode": "Research Assistant",
  "researchNotebook.tabLayouts": {
    "discover": "grid",
    "review": "list",
    "synthesize": "graph"
  }
}
```

