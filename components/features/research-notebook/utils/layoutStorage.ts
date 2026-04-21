/**
 * Layout state storage utilities for Research Notebook
 * Handles localStorage persistence of layout configuration
 */

export const STORAGE_KEYS = {
  COLUMN_WIDTHS: 'research-notebook-column-widths',
  COLLAPSE_STATES: 'research-notebook-collapse-states',
  ACTIVE_TAB: 'research-notebook-active-tab',
  AGENT_MODE: 'research-notebook-agent-mode',
  TAB_LAYOUTS: 'research-notebook-tab-layouts',
} as const

export interface ColumnWidths {
  left: number
  right: number
}

export interface CollapseStates {
  left: boolean
  right: boolean
}

export interface TabLayouts {
  discover: 'grid' | 'list'
  review: 'list' | 'grid'
  synthesize: 'graph' | 'list'
}

export interface LayoutState {
  columnWidths: ColumnWidths
  collapseStates: CollapseStates
  activeTab: string
  agentMode: string
  tabLayouts: TabLayouts
}

export const DEFAULT_LAYOUT: LayoutState = {
  columnWidths: { left: 240, right: 320 },
  collapseStates: { left: false, right: false },
  activeTab: 'discover',
  agentMode: 'Research Assistant',
  tabLayouts: { discover: 'grid', review: 'list', synthesize: 'graph' },
}

/**
 * Load layout state from localStorage
 * Returns DEFAULT_LAYOUT as fallback if localStorage is empty or invalid
 */
export function loadLayoutState(): LayoutState {
  try {
    const state: Partial<LayoutState> = {}

    // Load each property individually
    const savedWidths = localStorage.getItem(STORAGE_KEYS.COLUMN_WIDTHS)
    if (savedWidths) {
      state.columnWidths = JSON.parse(savedWidths)
    }

    const savedCollapse = localStorage.getItem(STORAGE_KEYS.COLLAPSE_STATES)
    if (savedCollapse) {
      state.collapseStates = JSON.parse(savedCollapse)
    }

    const savedTab = localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB)
    if (savedTab) {
      state.activeTab = JSON.parse(savedTab)
    }

    const savedMode = localStorage.getItem(STORAGE_KEYS.AGENT_MODE)
    if (savedMode) {
      state.agentMode = JSON.parse(savedMode)
    }

    const savedLayouts = localStorage.getItem(STORAGE_KEYS.TAB_LAYOUTS)
    if (savedLayouts) {
      state.tabLayouts = JSON.parse(savedLayouts)
    }

    // Merge with defaults for missing properties
    return {
      ...DEFAULT_LAYOUT,
      ...state,
    }
  } catch (error) {
    console.error('Failed to load layout state from localStorage:', error)
    return DEFAULT_LAYOUT
  }
}

/**
 * Save partial layout state to localStorage
 * Only saves properties that are provided
 */
export function saveLayoutState(state: Partial<LayoutState>): void {
  try {
    if (state.columnWidths) {
      localStorage.setItem(STORAGE_KEYS.COLUMN_WIDTHS, JSON.stringify(state.columnWidths))
    }

    if (state.collapseStates) {
      localStorage.setItem(STORAGE_KEYS.COLLAPSE_STATES, JSON.stringify(state.collapseStates))
    }

    if (state.activeTab !== undefined) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, JSON.stringify(state.activeTab))
    }

    if (state.agentMode !== undefined) {
      localStorage.setItem(STORAGE_KEYS.AGENT_MODE, JSON.stringify(state.agentMode))
    }

    if (state.tabLayouts) {
      localStorage.setItem(STORAGE_KEYS.TAB_LAYOUTS, JSON.stringify(state.tabLayouts))
    }
  } catch (error) {
    console.error('Failed to save layout state to localStorage:', error)
  }
}
