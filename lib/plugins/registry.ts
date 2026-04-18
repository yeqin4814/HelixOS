import {
  PluginManifest,
  PluginEntry,
  PluginType,
  PluginStatus,
  PLUGIN_TYPES,
} from './types'
import {
  PluginValidationError,
  DuplicatePluginError,
  PluginNotFoundError,
  PluginDependencyError,
} from './errors'

const SEMVER_RE = /^\d+\.\d+\.\d+/

export interface GetPluginsOptions {
  includeDisabled?: boolean
}

export class PluginRegistry {
  private plugins = new Map<string, PluginEntry>()

  validateManifest(manifest: PluginManifest): void {
    if (!manifest.id) throw new PluginValidationError('Plugin id is required')
    if (!manifest.name)
      throw new PluginValidationError('Plugin name is required')
    if (!SEMVER_RE.test(manifest.version))
      throw new PluginValidationError(
        `Invalid version "${manifest.version}" — must be semver`,
      )
    if (!PLUGIN_TYPES.includes(manifest.type))
      throw new PluginValidationError(`Invalid plugin type "${manifest.type}"`)
  }

  register(manifest: PluginManifest): void {
    this.validateManifest(manifest)

    if (this.plugins.has(manifest.id)) {
      throw new DuplicatePluginError(manifest.id)
    }

    // Check dependencies
    const missing = (manifest.dependencies ?? []).filter(
      (dep) => !this.plugins.has(dep),
    )
    if (missing.length > 0) {
      throw new PluginDependencyError(manifest.id, missing)
    }

    this.plugins.set(manifest.id, { manifest, status: 'registered' })
  }

  unregister(id: string): void {
    if (!this.plugins.has(id)) throw new PluginNotFoundError(id)
    this.plugins.delete(id)
  }

  getPlugin(id: string): PluginEntry | undefined {
    return this.plugins.get(id)
  }

  getPlugins(
    type?: PluginType,
    options?: GetPluginsOptions,
  ): PluginEntry[] {
    const includeDisabled = options?.includeDisabled ?? false
    let entries = Array.from(this.plugins.values())

    if (!includeDisabled) {
      entries = entries.filter((e) => e.status !== 'disabled')
    }
    if (type) {
      entries = entries.filter((e) => e.manifest.type === type)
    }

    return entries.sort((a, b) => a.manifest.priority - b.manifest.priority)
  }

  enable(id: string): void {
    const entry = this.plugins.get(id)
    if (!entry) throw new PluginNotFoundError(id)
    entry.status = 'registered'
  }

  disable(id: string): void {
    const entry = this.plugins.get(id)
    if (!entry) throw new PluginNotFoundError(id)
    entry.status = 'disabled'
  }

  async initPlugin(id: string): Promise<void> {
    const entry = this.plugins.get(id)
    if (!entry) throw new PluginNotFoundError(id)
    await entry.manifest.hooks.init?.()
    entry.status = 'active'
  }

  async destroyPlugin(id: string): Promise<void> {
    const entry = this.plugins.get(id)
    if (!entry) throw new PluginNotFoundError(id)
    await entry.manifest.hooks.destroy?.()
    entry.status = 'registered'
  }

  async initAll(): Promise<void> {
    for (const [id, entry] of this.plugins) {
      if (entry.status !== 'disabled') {
        await this.initPlugin(id)
      }
    }
  }

  async destroyAll(): Promise<void> {
    for (const [id, entry] of this.plugins) {
      if (entry.status === 'active') {
        await this.destroyPlugin(id)
      }
    }
  }
}
