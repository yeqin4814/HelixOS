export class PluginError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PluginError'
  }
}

export class PluginValidationError extends PluginError {
  constructor(message: string) {
    super(message)
    this.name = 'PluginValidationError'
  }
}

export class DuplicatePluginError extends PluginError {
  constructor(id: string) {
    super(`Plugin with id "${id}" is already registered`)
    this.name = 'DuplicatePluginError'
  }
}

export class PluginNotFoundError extends PluginError {
  constructor(id: string) {
    super(`Plugin "${id}" not found`)
    this.name = 'PluginNotFoundError'
  }
}

export class PluginDependencyError extends PluginError {
  constructor(id: string, missing: string[]) {
    super(
      `Plugin "${id}" has unsatisfied dependencies: ${missing.join(', ')}`,
    )
    this.name = 'PluginDependencyError'
  }
}
