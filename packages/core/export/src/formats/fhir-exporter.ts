import type { ExportOptions } from '../types'

function toFHIRResource(item: Record<string, unknown>) {
  return {
    resourceType: 'ResearchStudy',
    id: item.id,
    title: item.title,
    status: item.status ?? 'active',
  }
}

export async function* fhirExport(
  data: Record<string, unknown>[],
  _options?: ExportOptions
): AsyncGenerator<string> {
  const bundle = {
    resourceType: 'Bundle',
    type: 'collection',
    entry: data.map((item) => ({
      resource: toFHIRResource(item),
    })),
  }
  yield JSON.stringify(bundle)
}

export const fhirExporter = {
  format: 'fhir' as const,
  export: fhirExport,
}
