import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { loadLayoutState, saveLayoutState, STORAGE_KEYS, DEFAULT_LAYOUT, type TabLayouts } from '../utils/layoutStorage'

describe('layoutStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('STORAGE_KEYS', () => {
    it('should have all required keys defined', () => {
      expect(STORAGE_KEYS).toHaveProperty('COLUMN_WIDTHS')
      expect(STORAGE_KEYS).toHaveProperty('COLLAPSE_STATES')
      expect(STORAGE_KEYS).toHaveProperty('ACTIVE_TAB')
      expect(STORAGE_KEYS).toHaveProperty('AGENT_MODE')
      expect(STORAGE_KEYS).toHaveProperty('TAB_LAYOUTS')
    })

    it('should have string values for all keys', () => {
      Object.values(STORAGE_KEYS).forEach((value) => {
        expect(typeof value).toBe('string')
      })
    })
  })

  describe('DEFAULT_LAYOUT', () => {
    it('should have correct default column widths', () => {
      expect(DEFAULT_LAYOUT.columnWidths).toEqual({ left: 240, right: 320 })
    })

    it('should have correct default collapse states', () => {
      expect(DEFAULT_LAYOUT.collapseStates).toEqual({ left: false, right: false })
    })

    it('should have correct default active tab', () => {
      expect(DEFAULT_LAYOUT.activeTab).toBe('discover')
    })

    it('should have correct default agent mode', () => {
      expect(DEFAULT_LAYOUT.agentMode).toBe('Research Assistant')
    })

    it('should have correct default tab layouts', () => {
      expect(DEFAULT_LAYOUT.tabLayouts).toEqual({
        discover: 'grid',
        review: 'list',
        synthesize: 'graph',
      })
    })
  })

  describe('loadLayoutState', () => {
    it('should return DEFAULT_LAYOUT when localStorage is empty', () => {
      const state = loadLayoutState()
      expect(state).toEqual(DEFAULT_LAYOUT)
    })

    it('should return DEFAULT_LAYOUT when stored value is invalid JSON', () => {
      localStorage.setItem(STORAGE_KEYS.COLUMN_WIDTHS, 'invalid json')
      const state = loadLayoutState()
      expect(state).toEqual(DEFAULT_LAYOUT)
    })

    it('should load column widths from localStorage', () => {
      const customWidths = { left: 300, right: 400 }
      localStorage.setItem(STORAGE_KEYS.COLUMN_WIDTHS, JSON.stringify(customWidths))

      const state = loadLayoutState()
      expect(state.columnWidths).toEqual(customWidths)
    })

    it('should load collapse states from localStorage', () => {
      const customCollapse = { left: true, right: false }
      localStorage.setItem(STORAGE_KEYS.COLLAPSE_STATES, JSON.stringify(customCollapse))

      const state = loadLayoutState()
      expect(state.collapseStates).toEqual(customCollapse)
    })

    it('should load active tab from localStorage', () => {
      const activeTab = 'review'
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, JSON.stringify(activeTab))

      const state = loadLayoutState()
      expect(state.activeTab).toBe(activeTab)
    })

    it('should load agent mode from localStorage', () => {
      const agentMode = 'Evidence Reviewer'
      localStorage.setItem(STORAGE_KEYS.AGENT_MODE, JSON.stringify(agentMode))

      const state = loadLayoutState()
      expect(state.agentMode).toBe(agentMode)
    })

    it('should load tab layouts from localStorage', () => {
      const customLayouts: TabLayouts = {
        discover: 'list',
        review: 'grid',
        synthesize: 'list',
      }
      localStorage.setItem(STORAGE_KEYS.TAB_LAYOUTS, JSON.stringify(customLayouts))

      const state = loadLayoutState()
      expect(state.tabLayouts).toEqual(customLayouts)
    })

    it('should merge loaded values with defaults for missing properties', () => {
      // Only set column widths
      const customWidths = { left: 300, right: 400 }
      localStorage.setItem(STORAGE_KEYS.COLUMN_WIDTHS, JSON.stringify(customWidths))

      const state = loadLayoutState()
      expect(state.columnWidths).toEqual(customWidths)
      expect(state.collapseStates).toEqual(DEFAULT_LAYOUT.collapseStates)
      expect(state.activeTab).toBe(DEFAULT_LAYOUT.activeTab)
      expect(state.agentMode).toBe(DEFAULT_LAYOUT.agentMode)
      expect(state.tabLayouts).toEqual(DEFAULT_LAYOUT.tabLayouts)
    })
  })

  describe('saveLayoutState', () => {
    it('should save column widths to localStorage', () => {
      const widths = { left: 300, right: 400 }
      saveLayoutState({ columnWidths: widths })

      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.COLUMN_WIDTHS) || '{}')
      expect(saved).toEqual(widths)
    })

    it('should save collapse states to localStorage', () => {
      const collapse = { left: true, right: false }
      saveLayoutState({ collapseStates: collapse })

      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.COLLAPSE_STATES) || '{}')
      expect(saved).toEqual(collapse)
    })

    it('should save active tab to localStorage', () => {
      const activeTab = 'synthesize'
      saveLayoutState({ activeTab })

      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB) || '""')
      expect(saved).toBe(activeTab)
    })

    it('should save agent mode to localStorage', () => {
      const agentMode = 'Data Analyst'
      saveLayoutState({ agentMode })

      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.AGENT_MODE) || '""')
      expect(saved).toBe(agentMode)
    })

    it('should save tab layouts to localStorage', () => {
      const layouts: TabLayouts = {
        discover: 'list',
        review: 'list',
        synthesize: 'graph',
      }
      saveLayoutState({ tabLayouts: layouts })

      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAB_LAYOUTS) || '{}')
      expect(saved).toEqual(layouts)
    })

    it('should save multiple properties at once', () => {
      const state = {
        columnWidths: { left: 350, right: 380 },
        activeTab: 'review',
        agentMode: 'Evidence Reviewer',
      }
      saveLayoutState(state)

      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.COLUMN_WIDTHS) || '{}')).toEqual(state.columnWidths)
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB) || '""')).toBe(state.activeTab)
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.AGENT_MODE) || '""')).toBe(state.agentMode)
    })

    it('should not overwrite existing values when saving partial state', () => {
      // Set initial state
      localStorage.setItem(STORAGE_KEYS.COLUMN_WIDTHS, JSON.stringify({ left: 240, right: 320 }))
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, JSON.stringify('discover'))

      // Save only agent mode
      saveLayoutState({ agentMode: 'Synthesizer' })

      // Verify other values still exist
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.COLUMN_WIDTHS) || '{}')).toEqual({
        left: 240,
        right: 320,
      })
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB) || '""')).toBe('discover')
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.AGENT_MODE) || '""')).toBe('Synthesizer')
    })

    it('should handle empty partial state gracefully', () => {
      saveLayoutState({})
      // Should not crash and localStorage should remain unchanged
      expect(localStorage.length).toBe(0)
    })
  })
})
