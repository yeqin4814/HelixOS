export class ExportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ExportError'
  }
}

export class UnsupportedFormatError extends ExportError {
  constructor(format: string) {
    super(`Unsupported export format: ${format}`)
    this.name = 'UnsupportedFormatError'
  }
}
