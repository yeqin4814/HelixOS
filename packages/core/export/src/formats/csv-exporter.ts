import type { ExportOptions } from '../types'

function escapeCSV(value: unknown): string {
  if (value == null) return ''
  const str = Array.isArray(value) ? value.join('; ') : String(value)
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"'
  }
  return str
}

const CHUNK_SIZE = 100

export async function* csvExport(
  data: Record<string, unknown>[],
  options?: ExportOptions
): AsyncGenerator<string> {
  if (data.length === 0) return
  const keys = options?.fields ?? Object.keys(data[0])
  yield keys.join(',') + '\n'

  for (let i = 0; i < data.length; i += CHUNK_SIZE) {
    const chunk = data.slice(i, i + CHUNK_SIZE)
    yield chunk.map((row) => keys.map((k) => escapeCSV(row[k])).join(',')).join('\n') + '\n'
  }
}

export const csvExporter = {
  format: 'csv' as const,
  export: csvExport,
}
