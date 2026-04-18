import type { ExportFormat, ExportOptions, Exporter } from './types'
import { UnsupportedFormatError } from './errors'
import { jsonExporter } from './formats/json-exporter'
import { csvExporter } from './formats/csv-exporter'
import { bibtexExporter } from './formats/bibtex-exporter'
import { fhirExporter } from './formats/fhir-exporter'

export class ExportService {
  private registry = new Map<string, Exporter>()

  constructor() {
    this.registerFormat(jsonExporter)
    this.registerFormat(csvExporter)
    this.registerFormat(bibtexExporter)
    this.registerFormat(fhirExporter)
  }

  registerFormat(exporter: Exporter): void {
    this.registry.set(exporter.format, exporter)
  }

  getSupportedFormats(): ExportFormat[] {
    return [...this.registry.keys()]
  }

  async *export(
    data: Record<string, unknown>[],
    options: ExportOptions
  ): AsyncGenerator<string> {
    const exporter = this.registry.get(options.format)
    if (!exporter) {
      throw new UnsupportedFormatError(options.format)
    }

    let filtered = data

    // Date range filter
    if (options.dateRange) {
      const { field, from, to } = options.dateRange
      const fromDate = new Date(from).getTime()
      const toDate = new Date(to).getTime()
      filtered = filtered.filter((item) => {
        const val = new Date(item[field] as string).getTime()
        return val >= fromDate && val <= toDate
      })
    }

    // Field filter
    if (options.fields) {
      const fields = options.fields
      filtered = filtered.map((item) => {
        const picked: Record<string, unknown> = {}
        for (const f of fields) {
          if (f in item) picked[f] = item[f]
        }
        return picked
      })
    }

    yield* exporter.export(filtered, options)
  }
}
