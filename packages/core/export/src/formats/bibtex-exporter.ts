import type { ExportOptions } from '../types'

function makeCiteKey(item: Record<string, unknown>): string {
  const authors = item.authors as string[] | undefined
  const surname = authors?.[0]?.split(',')[0]?.trim() ?? 'unknown'
  return `${surname}${item.year ?? ''}`
}

export async function* bibtexExport(
  data: Record<string, unknown>[],
  _options?: ExportOptions
): AsyncGenerator<string> {
  for (const item of data) {
    const key = makeCiteKey(item)
    const authors = (item.authors as string[] | undefined)?.join(' and ') ?? ''
    yield `@article{${key},\n`
    yield `  title = {${item.title ?? ''}},\n`
    yield `  author = {${authors}},\n`
    yield `  year = {${item.year ?? ''}},\n`
    yield `  journal = {${item.journal ?? ''}},\n`
    yield `  doi = {${item.doi ?? ''}}\n`
    yield `}\n\n`
  }
}

export const bibtexExporter = {
  format: 'bibtex' as const,
  export: bibtexExport,
}
