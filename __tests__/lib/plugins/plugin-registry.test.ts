import { describe, it, expect, vi, beforeEach } from 'vitest'
import { PluginRegistry } from '@/lib/plugins/registry'
import {
  PluginManifest,
  PluginType,
  PluginStatus,
  PluginHooks,
} from '@/lib/plugins/types'
import {
  PluginValidationError,
  DuplicatePluginError,
  PluginNotFoundError,
  PluginDependencyError,
} from '@/lib/plugins/errors'

function makeManifest(overrides: Partial<PluginManifest> = {}): PluginManifest {
  return {
    id: 'test-plugin',
    name: 'Test Plugin',
    version: '1.0.0',
    type: 'source' as PluginType,
    dependencies: [],
    hooks: {},
    priority: 0,
    ...overrides,
  }
}

describe('PluginRegistry', () => {
  let registry: PluginRegistry

  beforeEach(() => {
    registry = new PluginRegistry()
  })

  // --- Registration & retrieval ---

  it('registers a plugin and retrieves it by id', () => {
    const manifest = makeManifest({ id: 'pubmed-source' })
    registry.register(manifest)
    const plugin = registry.getPlugin('pubmed-source')
    expect(plugin).toBeDefined()
    expect(plugin!.manifest.id).toBe('pubmed-source')
    expect(plugin!.status).toBe('registered')
  })

  it('returns undefined for unknown plugin id', () => {
    expect(registry.getPlugin('nonexistent')).toBeUndefined()
  })

  it('rejects duplicate plugin IDs', () => {
    registry.register(makeManifest({ id: 'dup' }))
    expect(() => registry.register(makeManifest({ id: 'dup' }))).toThrow(
      DuplicatePluginError,
    )
  })

  // --- Filtering by type ---

  it('getPlugins(type) filters correctly', () => {
    registry.register(makeManifest({ id: 'src1', type: 'source' }))
    registry.register(makeManifest({ id: 'tool1', type: 'tool' }))
    registry.register(makeManifest({ id: 'src2', type: 'source' }))
    registry.register(makeManifest({ id: 'exp1', type: 'exporter' }))

    expect(registry.getPlugins('source')).toHaveLength(2)
    expect(registry.getPlugins('tool')).toHaveLength(1)
    expect(registry.getPlugins('exporter')).toHaveLength(1)
    expect(registry.getPlugins('middleware')).toHaveLength(0)
  })

  it('getPlugins() without type returns all plugins', () => {
    registry.register(makeManifest({ id: 'a', type: 'source' }))
    registry.register(makeManifest({ id: 'b', type: 'tool' }))
    expect(registry.getPlugins()).toHaveLength(2)
  })

  // --- Plugin types ---

  it.each<PluginType>(['source', 'tool', 'exporter', 'middleware'])(
    'supports plugin type: %s',
    (type) => {
      const manifest = makeManifest({ id: `plugin-${type}`, type })
      registry.register(manifest)
      expect(registry.getPlugin(`plugin-${type}`)!.manifest.type).toBe(type)
    },
  )

  // --- Manifest validation ---

  it('rejects manifest without id', () => {
    expect(() =>
      registry.register(makeManifest({ id: '' })),
    ).toThrow(PluginValidationError)
  })

  it('rejects manifest without name', () => {
    expect(() =>
      registry.register(makeManifest({ name: '' })),
    ).toThrow(PluginValidationError)
  })

  it('rejects manifest with invalid version', () => {
    expect(() =>
      registry.register(makeManifest({ version: 'bad' })),
    ).toThrow(PluginValidationError)
  })

  it('rejects manifest with invalid type', () => {
    expect(() =>
      registry.register(makeManifest({ type: 'bogus' as PluginType })),
    ).toThrow(PluginValidationError)
  })

  // --- Dependencies ---

  it('registers plugin when dependencies are satisfied', () => {
    registry.register(makeManifest({ id: 'dep-a' }))
    registry.register(
      makeManifest({ id: 'dep-b', dependencies: ['dep-a'] }),
    )
    expect(registry.getPlugin('dep-b')).toBeDefined()
  })

  it('rejects plugin with unsatisfied dependencies', () => {
    expect(() =>
      registry.register(
        makeManifest({ id: 'child', dependencies: ['missing-parent'] }),
      ),
    ).toThrow(PluginDependencyError)
  })

  // --- Enable / Disable ---

  it('disables an enabled plugin', () => {
    registry.register(makeManifest({ id: 'tog' }))
    registry.disable('tog')
    expect(registry.getPlugin('tog')!.status).toBe('disabled')
  })

  it('enables a disabled plugin', () => {
    registry.register(makeManifest({ id: 'tog' }))
    registry.disable('tog')
    registry.enable('tog')
    expect(registry.getPlugin('tog')!.status).toBe('registered')
  })

  it('disable throws for unknown plugin', () => {
    expect(() => registry.disable('nope')).toThrow(PluginNotFoundError)
  })

  it('enable throws for unknown plugin', () => {
    expect(() => registry.enable('nope')).toThrow(PluginNotFoundError)
  })

  it('getPlugins filters out disabled plugins by default', () => {
    registry.register(makeManifest({ id: 'a', type: 'source' }))
    registry.register(makeManifest({ id: 'b', type: 'source' }))
    registry.disable('b')
    expect(registry.getPlugins('source')).toHaveLength(1)
  })

  it('getPlugins includes disabled plugins when asked', () => {
    registry.register(makeManifest({ id: 'a', type: 'source' }))
    registry.register(makeManifest({ id: 'b', type: 'source' }))
    registry.disable('b')
    expect(registry.getPlugins('source', { includeDisabled: true })).toHaveLength(2)
  })

  // --- Unregister ---

  it('unregisters a plugin', () => {
    registry.register(makeManifest({ id: 'rem' }))
    registry.unregister('rem')
    expect(registry.getPlugin('rem')).toBeUndefined()
  })

  it('unregister throws for unknown plugin', () => {
    expect(() => registry.unregister('nope')).toThrow(PluginNotFoundError)
  })

  // --- Priority ordering ---

  it('getPlugins returns plugins ordered by priority (ascending)', () => {
    registry.register(makeManifest({ id: 'low', type: 'source', priority: 10 }))
    registry.register(makeManifest({ id: 'high', type: 'source', priority: 1 }))
    registry.register(makeManifest({ id: 'mid', type: 'source', priority: 5 }))
    const ids = registry.getPlugins('source').map((p) => p.manifest.id)
    expect(ids).toEqual(['high', 'mid', 'low'])
  })

  // --- Lifecycle hooks ---

  it('init calls plugin init hook', async () => {
    const initFn = vi.fn()
    registry.register(makeManifest({ id: 'lc', hooks: { init: initFn } }))
    await registry.initPlugin('lc')
    expect(initFn).toHaveBeenCalledOnce()
    expect(registry.getPlugin('lc')!.status).toBe('active')
  })

  it('destroy calls plugin destroy hook', async () => {
    const destroyFn = vi.fn()
    registry.register(
      makeManifest({ id: 'lc', hooks: { init: vi.fn(), destroy: destroyFn } }),
    )
    await registry.initPlugin('lc')
    await registry.destroyPlugin('lc')
    expect(destroyFn).toHaveBeenCalledOnce()
    expect(registry.getPlugin('lc')!.status).toBe('registered')
  })

  it('initAll initialises all registered plugins', async () => {
    const init1 = vi.fn()
    const init2 = vi.fn()
    registry.register(makeManifest({ id: 'a', hooks: { init: init1 } }))
    registry.register(makeManifest({ id: 'b', hooks: { init: init2 } }))
    await registry.initAll()
    expect(init1).toHaveBeenCalledOnce()
    expect(init2).toHaveBeenCalledOnce()
  })

  it('destroyAll destroys all active plugins', async () => {
    const d1 = vi.fn()
    const d2 = vi.fn()
    registry.register(makeManifest({ id: 'a', hooks: { init: vi.fn(), destroy: d1 } }))
    registry.register(makeManifest({ id: 'b', hooks: { init: vi.fn(), destroy: d2 } }))
    await registry.initAll()
    await registry.destroyAll()
    expect(d1).toHaveBeenCalledOnce()
    expect(d2).toHaveBeenCalledOnce()
  })
})
