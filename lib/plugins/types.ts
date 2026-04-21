export const PLUGIN_TYPES = ['source', 'tool', 'exporter', 'middleware'] as const
export type PluginType = (typeof PLUGIN_TYPES)[number]

export type PluginStatus = 'registered' | 'active' | 'disabled'

export interface PluginHooks {
  init?: () => void | Promise<void>
  destroy?: () => void | Promise<void>
}

export interface PluginManifest {
  id: string
  name: string
  version: string
  type: PluginType
  dependencies: string[]
  hooks: PluginHooks
  priority: number
}

export interface PluginEntry {
  manifest: PluginManifest
  status: PluginStatus
}
