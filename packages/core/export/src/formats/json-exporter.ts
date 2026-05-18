export async function* jsonExport(
  data: Record<string, unknown>[]
): AsyncGenerator<string> {
  yield '['
  for (let i = 0; i < data.length; i++) {
    yield (i > 0 ? ',' : '') + JSON.stringify(data[i])
  }
  yield ']'
}

export const jsonExporter = {
  format: 'json' as const,
  export: jsonExport,
}
