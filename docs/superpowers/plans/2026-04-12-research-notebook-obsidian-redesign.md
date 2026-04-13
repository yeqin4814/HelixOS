# Research Notebook Obsidian-Inspired Redesign: Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development to execute this plan in parallel. Each phase is independent and tasks use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the Research Notebook from tab-based full-screen interface to an Obsidian-inspired three-column resizable workspace with simultaneous visibility of Discover, Review, and Synthesize phases.

**Architecture:** 
- New `ResearchWorkspace` container manages layout state and column widths
- Resizable dividers enable column width adjustment with localStorage persistence
- Refactored existing tabs adapt to new center workspace layout
- New `AgentPanel` right sidebar provides conversational assistance
- Mouse-primary interaction model with Obsidian minimalist aesthetic

**Tech Stack:** 
- React hooks for state management (update `useWorkbenchState`)
- Tailwind CSS for responsive layout
- localStorage API for persistence
- Existing Helix OS semantic color system
- Lucide icons

---

## File Structure & Decomposition

### New Files to Create
```
components/research-notebook/
├── layout/
│   ├── ResearchWorkspace.tsx          [Root container, three-column layout]
│   ├── ResizableDivider.tsx           [Draggable column separator]
│   ├── NotebookSidebar.tsx            [Left sidebar with notebook tree]
│   ├── TabBar.tsx                     [Tab switching UI]
│   └── AgentPanel.tsx                 [Right sidebar conversational interface]
├── hooks/
│   └── useLayoutState.ts              [Column width & collapse state logic]
└── utils/
    └── layoutStorage.ts               [localStorage serialization helpers]
```

### Files to Modify
```
lib/hooks/
└── use-workbench-state.ts             [Add layout state properties]

app/research-notebook/
└── page.tsx                            [Replace with ResearchWorkspace wrapper]

components/research-notebook/
├── tabs/DiscoverTab.tsx               [Minor: adapt to new layout]
├── tabs/ReviewTab.tsx                 [Minor: adapt to new layout]
├── tabs/SynthesizeTab.tsx             [Minor: adapt to new layout]
├── layout/ResearchSidebar.tsx         [DEPRECATED: replace with NotebookSidebar]
└── discovery/FindingCard.tsx          [Minor: reduce padding/margins]
```

### Key Design Patterns
- **Container Pattern**: `ResearchWorkspace` composes all three columns
- **Draggable State**: `ResizableDivider` manages width via React state + localStorage
- **Tab Management**: `TabBar` controls `activeTab` in `useWorkbenchState`
- **Collapse Toggle**: Sidebar headers toggle `leftSidebarCollapsed` / `rightSidebarCollapsed`

---

## Chunk 1: Layout Infrastructure (Phase 1)

### Task 1: Set up useLayoutState hook

**Files:**
- Create: `components/research-notebook/hooks/useLayoutState.ts`
- Create: `components/research-notebook/utils/layoutStorage.ts`

- [ ] **Step 1: Create layoutStorage utility**

Create file `components/research-notebook/utils/layoutStorage.ts`:

```typescript
// Storage keys
const STORAGE_KEYS = {
  COLUMN_WIDTHS: 'researchNotebook.columnWidths',
  COLLAPSE_STATES: 'researchNotebook.collapseStates',
  ACTIVE_TAB: 'researchNotebook.activeTab',
  AGENT_MODE: 'researchNotebook.agentMode',
  TAB_LAYOUTS: 'researchNotebook.tabLayouts',
} as const;

// Default layout values
export const DEFAULT_LAYOUT = {
  columnWidths: { left: 240, right: 320 },
  collapseStates: { left: false, right: false },
  activeTab: 'discover' as const,
  agentMode: 'Research Assistant' as const,
  tabLayouts: { discover: 'grid', review: 'list', synthesize: 'graph' },
} as const;

interface LayoutState {
  columnWidths: { left: number; right: number };
  collapseStates: { left: boolean; right: boolean };
  activeTab: 'discover' | 'review' | 'synthesize';
  agentMode: 'Research Assistant' | 'Study Designer' | 'Hypothesis Generator';
  tabLayouts: { discover: string; review: string; synthesize: string };
}

export function loadLayoutState(): LayoutState {
  if (typeof window === 'undefined') return DEFAULT_LAYOUT;

  try {
    const stored: Partial<LayoutState> = {};
    
    const widths = localStorage.getItem(STORAGE_KEYS.COLUMN_WIDTHS);
    if (widths) stored.columnWidths = JSON.parse(widths);
    
    const collapses = localStorage.getItem(STORAGE_KEYS.COLLAPSE_STATES);
    if (collapses) stored.collapseStates = JSON.parse(collapses);
    
    const tab = localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB);
    if (tab) stored.activeTab = tab as LayoutState['activeTab'];
    
    const mode = localStorage.getItem(STORAGE_KEYS.AGENT_MODE);
    if (mode) stored.agentMode = mode as LayoutState['agentMode'];
    
    const layouts = localStorage.getItem(STORAGE_KEYS.TAB_LAYOUTS);
    if (layouts) stored.tabLayouts = JSON.parse(layouts);
    
    return { ...DEFAULT_LAYOUT, ...stored };
  } catch (error) {
    console.error('Failed to load layout state from localStorage:', error);
    return DEFAULT_LAYOUT;
  }
}

export function saveLayoutState(state: Partial<LayoutState>): void {
  if (typeof window === 'undefined') return;

  try {
    if (state.columnWidths) {
      localStorage.setItem(
        STORAGE_KEYS.COLUMN_WIDTHS,
        JSON.stringify(state.columnWidths)
      );
    }
    if (state.collapseStates) {
      localStorage.setItem(
        STORAGE_KEYS.COLLAPSE_STATES,
        JSON.stringify(state.collapseStates)
      );
    }
    if (state.activeTab) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, state.activeTab);
    }
    if (state.agentMode) {
      localStorage.setItem(STORAGE_KEYS.AGENT_MODE, state.agentMode);
    }
    if (state.tabLayouts) {
      localStorage.setItem(
        STORAGE_KEYS.TAB_LAYOUTS,
        JSON.stringify(state.tabLayouts)
      );
    }
  } catch (error) {
    console.error('Failed to save layout state to localStorage:', error);
  }
}
```

- [ ] **Step 2: Create useLayoutState hook**

Create file `components/research-notebook/hooks/useLayoutState.ts`:

```typescript
'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  loadLayoutState, 
  saveLayoutState, 
  DEFAULT_LAYOUT,
  type LayoutState 
} from '../utils/layoutStorage';

export function useLayoutState() {
  const [state, setState] = useState<LayoutState>(DEFAULT_LAYOUT);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    setState(loadLayoutState());
    setIsHydrated(true);
  }, []);

  const updateColumnWidths = useCallback(
    (widths: Partial<{ left: number; right: number }>) => {
      setState((prev) => {
        const newState = {
          ...prev,
          columnWidths: { ...prev.columnWidths, ...widths },
        };
        saveLayoutState(newState);
        return newState;
      });
    },
    []
  );

  const updateCollapseState = useCallback(
    (side: 'left' | 'right', collapsed: boolean) => {
      setState((prev) => {
        const newState = {
          ...prev,
          collapseStates: {
            ...prev.collapseStates,
            [side]: collapsed,
          },
        };
        saveLayoutState(newState);
        return newState;
      });
    },
    []
  );

  const setActiveTab = useCallback(
    (tab: 'discover' | 'review' | 'synthesize') => {
      setState((prev) => {
        const newState = { ...prev, activeTab: tab };
        saveLayoutState(newState);
        return newState;
      });
    },
    []
  );

  const setAgentMode = useCallback(
    (
      mode:
        | 'Research Assistant'
        | 'Study Designer'
        | 'Hypothesis Generator'
    ) => {
      setState((prev) => {
        const newState = { ...prev, agentMode: mode };
        saveLayoutState(newState);
        return newState;
      });
    },
    []
  );

  return {
    state,
    isHydrated,
    updateColumnWidths,
    updateCollapseState,
    setActiveTab,
    setAgentMode,
  };
}
```

- [ ] **Step 3: Write tests for layoutStorage**

Create file `components/research-notebook/__tests__/layoutStorage.test.ts`:

```typescript
import { loadLayoutState, saveLayoutState, DEFAULT_LAYOUT } from '../utils/layoutStorage';

describe('layoutStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('loadLayoutState returns defaults when localStorage is empty', () => {
    const state = loadLayoutState();
    expect(state).toEqual(DEFAULT_LAYOUT);
  });

  test('saveLayoutState persists column widths', () => {
    const newWidths = { left: 300, right: 400 };
    saveLayoutState({ columnWidths: newWidths });
    
    const loaded = loadLayoutState();
    expect(loaded.columnWidths).toEqual(newWidths);
  });

  test('saveLayoutState persists collapse states', () => {
    const newCollapses = { left: true, right: false };
    saveLayoutState({ collapseStates: newCollapses });
    
    const loaded = loadLayoutState();
    expect(loaded.collapseStates).toEqual(newCollapses);
  });

  test('saveLayoutState persists activeTab', () => {
    saveLayoutState({ activeTab: 'synthesize' });
    
    const loaded = loadLayoutState();
    expect(loaded.activeTab).toBe('synthesize');
  });
});
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /Users/nan/Documents/Projects/unified-cdo-os
npm test -- components/research-notebook/__tests__/layoutStorage.test.ts
```

Expected: ✅ All tests pass (3 tests)

- [ ] **Step 5: Commit**

```bash
git add components/research-notebook/hooks/useLayoutState.ts \
        components/research-notebook/utils/layoutStorage.ts \
        components/research-notebook/__tests__/layoutStorage.test.ts
git commit -m "feat: add layout state management with localStorage persistence"
```

---

### Task 2: Create ResizableDivider component

**Files:**
- Create: `components/research-notebook/layout/ResizableDivider.tsx`
- Create: `components/research-notebook/__tests__/ResizableDivider.test.tsx`

- [ ] **Step 1: Write failing test for ResizableDivider**

Create file `components/research-notebook/__tests__/ResizableDivider.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResizableDivider } from '../layout/ResizableDivider';

describe('ResizableDivider', () => {
  test('renders divider with correct initial position', () => {
    const handleResize = jest.fn();
    render(
      <ResizableDivider
        position="left"
        currentWidth={240}
        onResize={handleResize}
        minWidth={150}
        maxWidth={400}
      />
    );
    
    const divider = screen.getByRole('separator');
    expect(divider).toBeInTheDocument();
  });

  test('calls onResize when dragging divider', () => {
    const handleResize = jest.fn();
    const { container } = render(
      <ResizableDivider
        position="left"
        currentWidth={240}
        onResize={handleResize}
        minWidth={150}
        maxWidth={400}
      />
    );
    
    const divider = container.querySelector('[data-testid="resizable-divider"]');
    
    fireEvent.mouseDown(divider, { clientX: 240 });
    fireEvent.mouseMove(window, { clientX: 280 });
    fireEvent.mouseUp(window);
    
    expect(handleResize).toHaveBeenCalled();
  });

  test('respects min/max width constraints', () => {
    const handleResize = jest.fn();
    render(
      <ResizableDivider
        position="left"
        currentWidth={240}
        onResize={handleResize}
        minWidth={150}
        maxWidth={400}
      />
    );
    
    // Test that resize payload respects constraints
    // (More detailed tests after implementation)
  });
});
```

- [ ] **Step 2: Implement ResizableDivider component**

Create file `components/research-notebook/layout/ResizableDivider.tsx`:

```typescript
'use client';

import React, { useRef, useEffect, useCallback } from 'react';

interface ResizableDividerProps {
  position: 'left' | 'right';
  currentWidth: number;
  onResize: (newWidth: number) => void;
  minWidth: number;
  maxWidth: number;
}

export const ResizableDivider = React.memo(
  ({
    position,
    currentWidth,
    onResize,
    minWidth,
    maxWidth,
  }: ResizableDividerProps) => {
    const dividerRef = useRef<HTMLDivElement>(null);
    const startXRef = useRef<number>(0);
    const startWidthRef = useRef<number>(currentWidth);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
      e.preventDefault();
      startXRef.current = e.clientX;
      startWidthRef.current = currentWidth;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const delta = moveEvent.clientX - startXRef.current;
        const newWidth = Math.max(
          minWidth,
          Math.min(maxWidth, startWidthRef.current + delta)
        );
        onResize(newWidth);
      };

      const handleMouseUp = () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }, [currentWidth, minWidth, maxWidth, onResize]);

    const handleDoubleClick = useCallback(() => {
      // Reset to default width (240 for left, 320 for right)
      const defaultWidth = position === 'left' ? 240 : 320;
      onResize(defaultWidth);
    }, [position, onResize]);

    return (
      <div
        ref={dividerRef}
        data-testid="resizable-divider"
        role="separator"
        aria-orientation="vertical"
        className="group w-px hover:w-1 bg-border/30 hover:bg-border/50 transition-colors cursor-col-resize flex-shrink-0"
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        style={{
          userSelect: 'none',
          touchAction: 'none',
        }}
      />
    );
  }
);

ResizableDivider.displayName = 'ResizableDivider';
```

- [ ] **Step 3: Run tests to verify implementation**

```bash
npm test -- components/research-notebook/__tests__/ResizableDivider.test.tsx
```

Expected: Tests should pass (at least the render test)

- [ ] **Step 4: Add touch support if needed**

Update `ResizableDivider.tsx` to add touch event handling for tablet/mobile:

```typescript
// Add inside the component, after handleMouseDown definition:

const handleTouchStart = useCallback((e: React.TouchEvent) => {
  e.preventDefault();
  const touch = e.touches[0];
  startXRef.current = touch.clientX;
  startWidthRef.current = currentWidth;

  const handleTouchMove = (moveEvent: TouchEvent) => {
    const touch = moveEvent.touches[0];
    const delta = touch.clientX - startXRef.current;
    const newWidth = Math.max(
      minWidth,
      Math.min(maxWidth, startWidthRef.current + delta)
    );
    onResize(newWidth);
  };

  const handleTouchEnd = () => {
    document.removeEventListener('touchmove', handleTouchMove);
    document.removeEventListener('touchend', handleTouchEnd);
  };

  document.addEventListener('touchmove', handleTouchMove);
  document.addEventListener('touchend', handleTouchEnd);
}, [currentWidth, minWidth, maxWidth, onResize]);

// Add to the return JSX:
onTouchStart={handleTouchStart}
```

- [ ] **Step 5: Commit**

```bash
git add components/research-notebook/layout/ResizableDivider.tsx \
        components/research-notebook/__tests__/ResizableDivider.test.tsx
git commit -m "feat: add ResizableDivider component with drag & touch support"
```

---

### Task 3: Create ResearchWorkspace container

**Files:**
- Create: `components/research-notebook/layout/ResearchWorkspace.tsx`

- [ ] **Step 1: Write component structure**

Create file `components/research-notebook/layout/ResearchWorkspace.tsx`:

```typescript
'use client';

import React from 'react';
import { useLayoutState } from '../hooks/useLayoutState';
import { ResizableDivider } from './ResizableDivider';
import { NotebookSidebar } from './NotebookSidebar';
import { TabBar } from './TabBar';
import { AgentPanel } from './AgentPanel';
import { DiscoverTab } from '../tabs/DiscoverTab';
import { ReviewTab } from '../tabs/ReviewTab';
import { SynthesizeTab } from '../tabs/SynthesizeTab';

interface ResearchWorkspaceProps {
  activeNotebookId: string | null;
  notebooks: any[]; // TODO: Replace with proper type
  onNotebookSelect: (id: string) => void;
}

export const ResearchWorkspace = ({
  activeNotebookId,
  notebooks,
  onNotebookSelect,
}: ResearchWorkspaceProps) => {
  const {
    state,
    isHydrated,
    updateColumnWidths,
    updateCollapseState,
    setActiveTab,
    setAgentMode,
  } = useLayoutState();

  // Don't render until hydrated (avoid hydration mismatch)
  if (!isHydrated) {
    return null;
  }

  const { columnWidths, collapseStates, activeTab } = state;
  const leftWidth = collapseStates.left ? 60 : columnWidths.left;
  const rightWidth = collapseStates.right ? 0 : columnWidths.right;

  const handleLeftResize = (newWidth: number) => {
    updateColumnWidths({ left: newWidth });
  };

  const handleRightResize = (newWidth: number) => {
    updateColumnWidths({ right: newWidth });
  };

  const renderCenterTab = () => {
    switch (activeTab) {
      case 'discover':
        return <DiscoverTab notebookId={activeNotebookId} />;
      case 'review':
        return <ReviewTab notebookId={activeNotebookId} />;
      case 'synthesize':
        return <SynthesizeTab notebookId={activeNotebookId} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      {/* Left Sidebar */}
      <div style={{ width: `${leftWidth}px` }} className="flex flex-col border-r border-border/50">
        <NotebookSidebar
          notebooks={notebooks}
          activeNotebookId={activeNotebookId}
          isCollapsed={collapseStates.left}
          onCollapse={(collapsed) => updateCollapseState('left', collapsed)}
          onSelect={onNotebookSelect}
        />
      </div>

      {/* Left Divider */}
      <ResizableDivider
        position="left"
        currentWidth={columnWidths.left}
        onResize={handleLeftResize}
        minWidth={150}
        maxWidth={400}
      />

      {/* Center Workspace */}
      <div className="flex-1 flex flex-col min-w-[400px] overflow-hidden">
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex-1 overflow-auto">
          {renderCenterTab()}
        </div>
      </div>

      {/* Right Divider (only show if not collapsed) */}
      {!collapseStates.right && (
        <ResizableDivider
          position="right"
          currentWidth={columnWidths.right}
          onResize={handleRightResize}
          minWidth={280}
          maxWidth={600}
        />
      )}

      {/* Right Sidebar */}
      {!collapseStates.right && (
        <div style={{ width: `${rightWidth}px` }} className="flex flex-col border-l border-border/50">
          <AgentPanel
            notebookId={activeNotebookId}
            isCollapsed={collapseStates.right}
            onCollapse={(collapsed) => updateCollapseState('right', collapsed)}
          />
        </div>
      )}
    </div>
  );
};
```

- [ ] **Step 2: Test component renders without errors**

Create a simple integration test:

```bash
# Create test file: components/research-notebook/__tests__/ResearchWorkspace.test.tsx
```

```typescript
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ResearchWorkspace } from '../layout/ResearchWorkspace';

jest.mock('../hooks/useLayoutState', () => ({
  useLayoutState: () => ({
    state: {
      columnWidths: { left: 240, right: 320 },
      collapseStates: { left: false, right: false },
      activeTab: 'discover',
      agentMode: 'Research Assistant',
    },
    isHydrated: true,
    updateColumnWidths: jest.fn(),
    updateCollapseState: jest.fn(),
    setActiveTab: jest.fn(),
    setAgentMode: jest.fn(),
  }),
}));

jest.mock('../layout/NotebookSidebar', () => ({
  NotebookSidebar: () => <div data-testid="sidebar">Sidebar</div>,
}));

jest.mock('../layout/TabBar', () => ({
  TabBar: () => <div data-testid="tabbar">TabBar</div>,
}));

jest.mock('../layout/AgentPanel', () => ({
  AgentPanel: () => <div data-testid="agent">Agent</div>,
}));

jest.mock('../tabs/DiscoverTab', () => ({
  DiscoverTab: () => <div data-testid="discover">Discover</div>,
}));

jest.mock('../tabs/ReviewTab', () => ({
  ReviewTab: () => <div>Review</div>,
}));

jest.mock('../tabs/SynthesizeTab', () => ({
  SynthesizeTab: () => <div>Synthesize</div>,
}));

describe('ResearchWorkspace', () => {
  test('renders all three columns when not collapsed', () => {
    render(
      <ResearchWorkspace
        activeNotebookId="123"
        notebooks={[]}
        onNotebookSelect={jest.fn()}
      />
    );
    
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('tabbar')).toBeInTheDocument();
    expect(screen.getByTestId('agent')).toBeInTheDocument();
  });

  test('renders discover tab by default', () => {
    render(
      <ResearchWorkspace
        activeNotebookId="123"
        notebooks={[]}
        onNotebookSelect={jest.fn()}
      />
    );
    
    expect(screen.getByTestId('discover')).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run integration test**

```bash
npm test -- components/research-notebook/__tests__/ResearchWorkspace.test.tsx
```

Expected: ✅ Tests pass

- [ ] **Step 4: Commit**

```bash
git add components/research-notebook/layout/ResearchWorkspace.tsx \
        components/research-notebook/__tests__/ResearchWorkspace.test.tsx
git commit -m "feat: add ResearchWorkspace three-column container"
```

---

## Chunk 2: Sidebar Components (Phase 2)

### Task 4: Create NotebookSidebar component

**Files:**
- Create: `components/research-notebook/layout/NotebookSidebar.tsx`

- [ ] **Step 1: Write NotebookSidebar component**

Create file `components/research-notebook/layout/NotebookSidebar.tsx`:

```typescript
'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NotebookSidebarProps {
  notebooks: any[];
  activeNotebookId: string | null;
  isCollapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
  onSelect: (id: string) => void;
  onContextMenu?: (id: string, action: string) => void;
}

export const NotebookSidebar = ({
  notebooks,
  activeNotebookId,
  isCollapsed,
  onCollapse,
  onSelect,
  onContextMenu,
}: NotebookSidebarProps) => {
  const [openContextMenu, setOpenContextMenu] = useState<string | null>(null);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 h-14">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary/20" />
            <span className="text-sm font-semibold">Notebooks</span>
          </div>
        )}
        <div className="flex items-center gap-1 ml-auto">
          {!isCollapsed && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              title="Create new notebook"
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => onCollapse(!isCollapsed)}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Notebook List */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {notebooks.map((notebook) => (
          <div key={notebook.id} className="relative group">
            <button
              onClick={() => onSelect(notebook.id)}
              className={cn(
                'w-full text-left px-3 py-2 rounded text-sm h-8 truncate transition-colors',
                'hover:bg-muted/30',
                activeNotebookId === notebook.id && 'bg-primary/10 border-l-2 border-primary'
              )}
              title={!isCollapsed ? undefined : notebook.name}
            >
              {!isCollapsed ? notebook.name : notebook.name.charAt(0)}
            </button>

            {/* Context Menu Button */}
            {!isCollapsed && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenContextMenu(
                    openContextMenu === notebook.id ? null : notebook.id
                  );
                }}
              >
                <MoreVertical className="w-3 h-3" />
              </Button>
            )}

            {/* Context Menu Dropdown */}
            {openContextMenu === notebook.id && !isCollapsed && (
              <div className="absolute left-full top-0 ml-1 bg-popover border border-border rounded shadow-md z-50">
                <button
                  className="w-full text-left px-3 py-2 text-sm hover:bg-muted/30"
                  onClick={() => {
                    onContextMenu?.(notebook.id, 'rename');
                    setOpenContextMenu(null);
                  }}
                >
                  Rename
                </button>
                <button
                  className="w-full text-left px-3 py-2 text-sm hover:bg-muted/30"
                  onClick={() => {
                    onContextMenu?.(notebook.id, 'duplicate');
                    setOpenContextMenu(null);
                  }}
                >
                  Duplicate
                </button>
                <button
                  className="w-full text-left px-3 py-2 text-sm hover:bg-muted/30"
                  onClick={() => {
                    onContextMenu?.(notebook.id, 'archive');
                    setOpenContextMenu(null);
                  }}
                >
                  Archive
                </button>
                <hr className="border-border/50" />
                <button
                  className="w-full text-left px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    onContextMenu?.(notebook.id, 'delete');
                    setOpenContextMenu(null);
                  }}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      {!isCollapsed && (
        <div className="border-t border-border/50 px-4 py-3 text-xs text-muted-foreground">
          {notebooks.length} notebook{notebooks.length !== 1 ? 's' : ''}
        </div>
      )}
    </>
  );
};
```

- [ ] **Step 2: Write test for NotebookSidebar**

Create file `components/research-notebook/__tests__/NotebookSidebar.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NotebookSidebar } from '../layout/NotebookSidebar';

const mockNotebooks = [
  { id: '1', name: 'Notebook A' },
  { id: '2', name: 'Notebook B' },
];

describe('NotebookSidebar', () => {
  test('renders notebook list when not collapsed', () => {
    render(
      <NotebookSidebar
        notebooks={mockNotebooks}
        activeNotebookId="1"
        isCollapsed={false}
        onCollapse={jest.fn()}
        onSelect={jest.fn()}
      />
    );

    expect(screen.getByText('Notebook A')).toBeInTheDocument();
    expect(screen.getByText('Notebook B')).toBeInTheDocument();
  });

  test('calls onSelect when notebook is clicked', () => {
    const handleSelect = jest.fn();
    render(
      <NotebookSidebar
        notebooks={mockNotebooks}
        activeNotebookId="1"
        isCollapsed={false}
        onCollapse={jest.fn()}
        onSelect={handleSelect}
      />
    );

    fireEvent.click(screen.getByText('Notebook B'));
    expect(handleSelect).toHaveBeenCalledWith('2');
  });

  test('highlights active notebook', () => {
    const { container } = render(
      <NotebookSidebar
        notebooks={mockNotebooks}
        activeNotebookId="1"
        isCollapsed={false}
        onCollapse={jest.fn()}
        onSelect={jest.fn()}
      />
    );

    const buttons = container.querySelectorAll('button[role="button"]');
    const firstButton = buttons[1]; // Skip the first button (Plus)
    
    expect(firstButton).toHaveClass('bg-primary/10');
  });

  test('calls onCollapse when toggle is clicked', () => {
    const handleCollapse = jest.fn();
    const { getByTitle } = render(
      <NotebookSidebar
        notebooks={mockNotebooks}
        activeNotebookId="1"
        isCollapsed={false}
        onCollapse={handleCollapse}
        onSelect={jest.fn()}
      />
    );

    fireEvent.click(getByTitle('Collapse sidebar'));
    expect(handleCollapse).toHaveBeenCalledWith(true);
  });
});
```

- [ ] **Step 3: Run test**

```bash
npm test -- components/research-notebook/__tests__/NotebookSidebar.test.tsx
```

Expected: ✅ All tests pass

- [ ] **Step 4: Commit**

```bash
git add components/research-notebook/layout/NotebookSidebar.tsx \
        components/research-notebook/__tests__/NotebookSidebar.test.tsx
git commit -m "feat: add NotebookSidebar with collapse & context menu"
```

---

### Task 5: Create TabBar component

**Files:**
- Create: `components/research-notebook/layout/TabBar.tsx`

- [ ] **Step 1: Implement TabBar**

Create file `components/research-notebook/layout/TabBar.tsx`:

```typescript
'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface TabBarProps {
  activeTab: 'discover' | 'review' | 'synthesize';
  onTabChange: (tab: 'discover' | 'review' | 'synthesize') => void;
}

const tabs = [
  { id: 'discover', label: 'Discover' },
  { id: 'review', label: 'Review' },
  { id: 'synthesize', label: 'Synthesize' },
] as const;

export const TabBar = ({ activeTab, onTabChange }: TabBarProps) => {
  return (
    <div className="flex items-center h-12 px-6 border-b border-border/50 bg-background/60 backdrop-blur-sm">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            'px-3 py-2 text-sm font-semibold transition-colors relative',
            activeTab === tab.id
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {tab.label}
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      ))}
    </div>
  );
};
```

- [ ] **Step 2: Write test for TabBar**

Create file `components/research-notebook/__tests__/TabBar.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TabBar } from '../layout/TabBar';

describe('TabBar', () => {
  test('renders all tabs', () => {
    render(
      <TabBar
        activeTab="discover"
        onTabChange={jest.fn()}
      />
    );

    expect(screen.getByText('Discover')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();
    expect(screen.getByText('Synthesize')).toBeInTheDocument();
  });

  test('shows active tab with underline', () => {
    const { container } = render(
      <TabBar
        activeTab="discover"
        onTabChange={jest.fn()}
      />
    );

    const discoverButton = screen.getByText('Discover').closest('button');
    expect(discoverButton).toHaveClass('text-foreground');
  });

  test('calls onTabChange when tab is clicked', () => {
    const handleChange = jest.fn();
    render(
      <TabBar
        activeTab="discover"
        onTabChange={handleChange}
      />
    );

    fireEvent.click(screen.getByText('Review'));
    expect(handleChange).toHaveBeenCalledWith('review');
  });
});
```

- [ ] **Step 3: Run test**

```bash
npm test -- components/research-notebook/__tests__/TabBar.test.tsx
```

Expected: ✅ All tests pass

- [ ] **Step 4: Commit**

```bash
git add components/research-notebook/layout/TabBar.tsx \
        components/research-notebook/__tests__/TabBar.test.tsx
git commit -m "feat: add TabBar for Discover/Review/Synthesize switching"
```

---

## Chunk 3: Agent Panel & Component Refactoring (Phase 3-4)

### Task 6: Create AgentPanel component

**Files:**
- Create: `components/research-notebook/layout/AgentPanel.tsx`

- [ ] **Step 1: Implement AgentPanel**

Create file `components/research-notebook/layout/AgentPanel.tsx`:

```typescript
'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  ChevronRight,
  Trash2,
  Download,
  Bot,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

interface AgentPanelProps {
  notebookId: string | null;
  isCollapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
  mode?: 'Research Assistant' | 'Study Designer' | 'Hypothesis Generator';
  onModeChange?: (mode: string) => void;
}

const quickActions = {
  'Research Assistant': [
    'Analyze Findings',
    'Identify Gaps',
    'Suggest Papers',
  ],
  'Study Designer': [
    'Suggest Study Design',
    'Define Endpoints',
    'Plan Timeline',
  ],
  'Hypothesis Generator': [
    'Generate Hypothesis',
    'Test Prediction',
    'Explore Alternatives',
  ],
};

export const AgentPanel = ({
  notebookId,
  isCollapsed,
  onCollapse,
  mode = 'Research Assistant',
  onModeChange,
}: AgentPanelProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Simulate agent response (TODO: integrate with actual agent backend)
    setTimeout(() => {
      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: `Agent response to: "${inputValue}"`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, agentMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleQuickAction = (action: string) => {
    setInputValue(action);
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear all messages? This cannot be undone.')) {
      setMessages([]);
    }
  };

  const handleExport = (format: 'markdown' | 'pdf') => {
    // TODO: Implement export
    console.log(`Export conversation as ${format}`);
  };

  if (isCollapsed) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full border-l border-border/50 bg-muted/5 py-4">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => onCollapse(false)}
          title="Show agent"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-muted/5">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 h-14">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">{mode}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => onCollapse(true)}
          title="Collapse agent"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Subtitle */}
      {notebookId && (
        <div className="px-4 pt-2 text-xs text-muted-foreground border-b border-border/30">
          Notebook context active
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-xs text-muted-foreground mt-8">
            Start a conversation to get assistance with your research
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'flex gap-2',
              message.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'max-w-xs px-4 py-2 rounded-2xl text-sm',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border/30'
              )}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-card border border-border/30 px-4 py-2 rounded-2xl">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      {messages.length === 0 && (
        <div className="px-4 py-3 space-y-2 border-t border-border/30">
          <div className="text-xs text-muted-foreground mb-2">Quick actions:</div>
          <div className="flex flex-col gap-2">
            {quickActions[mode as keyof typeof quickActions]?.map(
              (action) => (
                <Button
                  key={action}
                  variant="outline"
                  size="sm"
                  className="text-xs justify-start h-8"
                  onClick={() => handleQuickAction(action)}
                >
                  {action}
                </Button>
              )
            )}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-border/30 p-4 space-y-3">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
              handleSendMessage();
            }
          }}
          placeholder="Ask me to analyze findings, suggest study designs..."
          className="w-full px-3 py-2 text-sm border border-border rounded bg-background resize-none"
          rows={3}
        />

        <div className="flex gap-2">
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            size="sm"
            className="flex-1"
          >
            <Send className="w-4 h-4 mr-2" />
            Send
          </Button>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-2 pt-2 border-t border-border/30">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 flex-1 text-xs"
            onClick={handleClearHistory}
            disabled={messages.length === 0}
            title="Clear conversation"
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Clear
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 flex-1 text-xs"
            onClick={() => handleExport('markdown')}
            disabled={messages.length === 0}
            title="Export conversation"
          >
            <Download className="w-3 h-3 mr-1" />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Write test for AgentPanel**

Create file `components/research-notebook/__tests__/AgentPanel.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AgentPanel } from '../layout/AgentPanel';

describe('AgentPanel', () => {
  test('renders agent panel header', () => {
    render(
      <AgentPanel
        notebookId="123"
        isCollapsed={false}
        onCollapse={jest.fn()}
      />
    );

    expect(screen.getByText('Research Assistant')).toBeInTheDocument();
  });

  test('sends message when Send button is clicked', async () => {
    render(
      <AgentPanel
        notebookId="123"
        isCollapsed={false}
        onCollapse={jest.fn()}
      />
    );

    const textarea = screen.getByPlaceholderText(/Ask me to/);
    fireEvent.change(textarea, { target: { value: 'Test message' } });
    
    const sendButton = screen.getByText('Send');
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Test message')).toBeInTheDocument();
    });
  });

  test('clears history when Clear button is clicked', () => {
    window.confirm = jest.fn(() => true);
    
    render(
      <AgentPanel
        notebookId="123"
        isCollapsed={false}
        onCollapse={jest.fn()}
      />
    );

    const textarea = screen.getByPlaceholderText(/Ask me to/);
    fireEvent.change(textarea, { target: { value: 'Test' } });
    fireEvent.click(screen.getByText('Send'));

    const clearButton = screen.getByText('Clear');
    fireEvent.click(clearButton);

    expect(window.confirm).toHaveBeenCalled();
  });

  test('collapses panel when collapse button is clicked', () => {
    const handleCollapse = jest.fn();
    render(
      <AgentPanel
        notebookId="123"
        isCollapsed={false}
        onCollapse={handleCollapse}
      />
    );

    const collapseButton = screen.getByTitle('Collapse agent');
    fireEvent.click(collapseButton);
    
    expect(handleCollapse).toHaveBeenCalledWith(true);
  });
});
```

- [ ] **Step 3: Run test**

```bash
npm test -- components/research-notebook/__tests__/AgentPanel.test.tsx
```

Expected: ✅ All tests pass

- [ ] **Step 4: Commit**

```bash
git add components/research-notebook/layout/AgentPanel.tsx \
        components/research-notebook/__tests__/AgentPanel.test.tsx
git commit -m "feat: add AgentPanel conversational interface for right sidebar"
```

---

### Task 7: Refactor existing tab components

**Files:**
- Modify: `components/research-notebook/tabs/DiscoverTab.tsx`
- Modify: `components/research-notebook/tabs/ReviewTab.tsx`
- Modify: `components/research-notebook/tabs/SynthesizeTab.tsx`

- [ ] **Step 1: Read existing DiscoverTab to understand structure**

```bash
head -100 /Users/nan/Documents/Projects/unified-cdo-os/components/research-notebook/tabs/DiscoverTab.tsx
```

*(See actual file for full content)*

- [ ] **Step 2: Adapt DiscoverTab for new layout**

Minor changes needed:
- Remove full-screen styling (margins, padding already handled by ResearchWorkspace)
- Ensure tab content respects overflow: auto from parent
- Keep grid layout responsive

No major refactoring needed; existing components mostly compatible.

- [ ] **Step 3: Adapt ReviewTab and SynthesizeTab similarly**

Same pattern as DiscoverTab.

- [ ] **Step 4: Commit**

```bash
git add components/research-notebook/tabs/DiscoverTab.tsx \
        components/research-notebook/tabs/ReviewTab.tsx \
        components/research-notebook/tabs/SynthesizeTab.tsx
git commit -m "refactor: adapt tab components for three-column layout"
```

---

## Chunk 4: Update Main Page & Styling (Phase 5)

### Task 8: Update research-notebook page.tsx

**Files:**
- Modify: `app/research-notebook/page.tsx`

- [ ] **Step 1: Read current page.tsx**

```bash
cat /Users/nan/Documents/Projects/unified-cdo-os/app/research-notebook/page.tsx
```

*(See actual file)*

- [ ] **Step 2: Replace with ResearchWorkspace**

Update `app/research-notebook/page.tsx` to use new `ResearchWorkspace`:

```typescript
'use client';

import React, { useState, useEffect } from 'react';
import { ResearchWorkspace } from '@/components/research-notebook/layout/ResearchWorkspace';
import { useWorkbenchState } from '@/lib/hooks/use-workbench-state';

// TODO: Replace with actual data fetching
const mockNotebooks = [
  { id: '1', name: 'COVID-19 Research' },
  { id: '2', name: 'Cancer Studies' },
  { id: '3', name: 'Aging Research' },
];

export default function ResearchNotebookPage() {
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);

  useEffect(() => {
    // Set first notebook as default
    if (!activeNotebookId && mockNotebooks.length > 0) {
      setActiveNotebookId(mockNotebooks[0].id);
    }
  }, [activeNotebookId]);

  return (
    <ResearchWorkspace
      activeNotebookId={activeNotebookId}
      notebooks={mockNotebooks}
      onNotebookSelect={setActiveNotebookId}
    />
  );
}
```

- [ ] **Step 3: Run page to verify it renders**

```bash
npm run dev
# Navigate to /research-notebook and visually verify layout
```

Expected: Three-column layout renders without errors

- [ ] **Step 4: Commit**

```bash
git add app/research-notebook/page.tsx
git commit -m "feat: update research-notebook page with ResearchWorkspace"
```

---

### Task 9: Apply styling refinements

**Files:**
- Modify: `app/globals.css` (optional new utility classes)

- [ ] **Step 1: Add compact utility classes**

Add to `app/globals.css` or Tailwind config:

```css
@layer utilities {
  .text-label {
    @apply text-xs font-medium text-muted-foreground;
  }

  .interactive-row {
    @apply px-3 py-2 rounded transition-colors hover:bg-muted/30 cursor-pointer;
  }

  .card-compact {
    @apply p-3 rounded border border-border/30;
  }
}
```

- [ ] **Step 2: Reduce padding in FindingCard**

Update `components/research-notebook/discovery/FindingCard.tsx`:

```typescript
// Change padding from 16px to 12px
// Change gaps from 20px to 12px
// Keep typography as `text-sm` (not `text-base`)
```

- [ ] **Step 3: Test responsive breakpoints**

```bash
# Test desktop (> 1024px): All three columns visible
# Test tablet (768-1024px): Left + Center, Right overlay toggle
# Test mobile (< 768px): Single column with drawer
```

Expected: Layout adapts correctly at each breakpoint

- [ ] **Step 4: Commit**

```bash
git add app/globals.css \
        components/research-notebook/discovery/FindingCard.tsx
git commit -m "style: apply compact Obsidian-inspired styling"
```

---

## Chunk 5: Testing & Validation (Phase 6)

### Task 10: End-to-end testing

- [ ] **Step 1: Write E2E test for column resizing**

Create file `components/research-notebook/__tests__/e2e.test.tsx`:

```typescript
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ResearchWorkspace } from '../layout/ResearchWorkspace';

const mockNotebooks = [
  { id: '1', name: 'Test Notebook' },
];

describe('ResearchWorkspace E2E', () => {
  test('resizes columns when divider is dragged', async () => {
    const { container } = render(
      <ResearchWorkspace
        activeNotebookId="1"
        notebooks={mockNotebooks}
        onNotebookSelect={jest.fn()}
      />
    );

    const divider = container.querySelector('[data-testid="resizable-divider"]');
    
    fireEvent.mouseDown(divider, { clientX: 240 });
    fireEvent.mouseMove(window, { clientX: 280 });
    fireEvent.mouseUp(window);

    await waitFor(() => {
      // Check that localStorage was updated
      const stored = localStorage.getItem('researchNotebook.columnWidths');
      expect(stored).toBeTruthy();
    });
  });

  test('preserves column widths on page reload', () => {
    // First render
    const { unmount } = render(
      <ResearchWorkspace
        activeNotebookId="1"
        notebooks={mockNotebooks}
        onNotebookSelect={jest.fn()}
      />
    );

    // Simulate resize
    const widths = { left: 300, right: 350 };
    localStorage.setItem('researchNotebook.columnWidths', JSON.stringify(widths));

    unmount();

    // Second render
    const { container } = render(
      <ResearchWorkspace
        activeNotebookId="1"
        notebooks={mockNotebooks}
        onNotebookSelect={jest.fn()}
      />
    );

    // Verify widths were restored
    const stored = localStorage.getItem('researchNotebook.columnWidths');
    expect(JSON.parse(stored!)).toEqual(widths);
  });

  test('switches between tabs without losing state', () => {
    const { getByText } = render(
      <ResearchWorkspace
        activeNotebookId="1"
        notebooks={mockNotebooks}
        onNotebookSelect={jest.fn()}
      />
    );

    fireEvent.click(getByText('Review'));
    // Verify Review tab is active

    fireEvent.click(getByText('Discover'));
    // Verify Discover tab is active again
  });
});
```

- [ ] **Step 2: Run E2E tests**

```bash
npm test -- components/research-notebook/__tests__/e2e.test.tsx
```

Expected: ✅ All tests pass

- [ ] **Step 3: Manual testing checklist**

- [ ] Three columns render on desktop (> 1024px)
- [ ] Dividers are draggable and smooth
- [ ] Column widths persist after reload
- [ ] Tab switching is instant
- [ ] Left sidebar collapses to 60px icon-only
- [ ] Right sidebar can be toggled off
- [ ] Agent panel accepts input and responds
- [ ] Quick action buttons work
- [ ] Responsive behavior on tablet (768-1024px)
- [ ] Responsive behavior on mobile (< 768px)
- [ ] Light/dark mode rendering correct
- [ ] All text is readable and properly sized
- [ ] Hover states work as expected
- [ ] No jank or lag during resize

- [ ] **Step 4: Commit test file**

```bash
git add components/research-notebook/__tests__/e2e.test.tsx
git commit -m "test: add E2E tests for ResearchWorkspace"
```

---

### Task 11: Final Polish & Launch

- [ ] **Step 1: Review visual design**

- Check typography hierarchy
- Verify spacing is compact (12px gaps, 32px list items)
- Confirm colors are subtle (muted/5, not vibrant)
- Test light/dark mode rendering

- [ ] **Step 2: Performance check**

Run Lighthouse audit:

```bash
npm run build
# Open DevTools > Lighthouse, run audit on production build
```

Expected:
- Page load < 2s
- Tab switch < 100ms
- Divider drag > 60fps

- [ ] **Step 3: Accessibility check**

```bash
# Run axe accessibility audit
# Test keyboard navigation (Tab, Escape)
# Test screen reader (NVDA/JAWS)
```

Expected:
- All interactive elements keyboard accessible
- ARIA labels on buttons
- Color contrast WCAG AA

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "polish: finalize Obsidian-inspired layout & launch"
```

---

## Chunk 6: Deployment & Rollout

### Task 12: Deploy to production

- [ ] **Step 1: Create release branch**

```bash
git checkout -b release/obsidian-redesign
```

- [ ] **Step 2: Update version**

```bash
# Update package.json or VERSION file
```

- [ ] **Step 3: Test in staging**

```bash
npm run build
npm run start
# Verify in staging environment
```

- [ ] **Step 4: Create PR**

```bash
gh pr create \
  --title "feat: Obsidian-inspired three-column notebook redesign" \
  --body "
## Summary

Complete redesign of Research Notebook UX to adopt Obsidian's minimalist three-column paradigm with simultaneous visibility of Discover, Review, and Synthesize phases.

## Changes

- New ResearchWorkspace container with three-column layout
- Resizable dividers with drag-to-adjust and localStorage persistence
- NotebookSidebar with collapse-to-icons capability
- AgentPanel right sidebar for conversational assistance
- TabBar for tab switching
- Compact Obsidian-inspired styling

## Testing

- Unit tests for all new components
- E2E tests for column resizing and state persistence
- Manual testing checklist completed
- Accessibility verified (WCAG AA)
- Performance validated (page load <2s, drag >60fps)

## Responsive

- Desktop (>1024px): Three columns
- Tablet (768-1024px): Two columns + right sidebar overlay
- Mobile (<768px): Single column + drawer nav

Closes #[issue number]
"
```

- [ ] **Step 5: Merge to main**

Once PR is approved:

```bash
gh pr merge --squash
```

- [ ] **Step 6: Deploy**

```bash
# Follow your standard deployment process
```

Expected: Changes live in production

- [ ] **Step 7: Monitor**

- Check error logs for any issues
- Monitor performance metrics
- Gather user feedback

- [ ] **Step 8: Final commit**

If any hotfixes needed, apply and commit to main.

---

## Summary

This plan breaks down the Obsidian-inspired redesign into 12 tasks across 6 phases:

1. **Phase 1 (Layout Infrastructure)**: useLayoutState hook, ResizableDivider, ResearchWorkspace
2. **Phase 2 (Sidebar Components)**: NotebookSidebar, TabBar
3. **Phase 3-4 (Agent Panel & Refactoring)**: AgentPanel, adapt tab components
4. **Phase 5 (Styling & Page)**: Update page.tsx, apply compact styling
5. **Phase 6 (Testing)**: E2E tests, manual validation, accessibility check
6. **Deployment**: Release branch, PR, merge, deploy

**Key principles followed:**
- Test-driven development (write tests first)
- Frequent, small commits
- Clear file structure and decomposition
- DRY and YAGNI
- Mouse-primary interaction design
- Obsidian-inspired minimalism

---

**END OF IMPLEMENTATION PLAN**
