export type ExportFormat = 'json' | 'csv' | 'bibtex' | 'fhir' | (string & {})

export interface DateRangeFilter {
  field: string
  from: string
  to: string
}

export interface ExportOptions {
  format: ExportFormat
  fields?: string[]
  dateRange?: DateRangeFilter
}

export interface Exporter {
  format: ExportFormat
  export(data: Record<string, unknown>[], options?: ExportOptions): AsyncGenerator<string>
}
