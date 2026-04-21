import { describe, it, expect, beforeEach } from 'vitest'
import { ExportService } from '@/lib/export/service'
import { ExportError, UnsupportedFormatError } from '@/lib/export/errors'
import type { ExportFormat, ExportOptions, Exporter } from '@/lib/export/types'

const sampleData = [
  {
    id: '1',
    title: 'Efficacy of Protocol A',
    authors: ['Smith, J.', 'Doe, A.'],
    year: 2024,
    journal: 'Clinical Research Today',
    doi: '10.1234/crt.2024.001',
    status: 'published',
    createdAt: '2024-01-15T00:00:00Z',
  },
  {
    id: '2',
    title: 'Meta-analysis: CDO Outcomes',
    authors: ['Lee, K.'],
    year: 2023,
    journal: 'Journal of Evidence-Based Medicine',
    doi: '10.1234/jebm.2023.042',
    status: 'draft',
    createdAt: '2023-06-01T00:00:00Z',
  },
  {
    id: '3',
    title: 'Field with "quotes" and, commas',
    authors: ['O\'Brien, M.'],
    year: 2024,
    journal: 'Special Characters Review',
    doi: '10.1234/scr.2024.099',
    status: 'published',
    createdAt: '2024-03-20T00:00:00Z',
  },
]

async function collectStream(gen: AsyncGenerator<string>): Promise<string> {
  const chunks: string[] = []
  for await (const chunk of gen) {
    chunks.push(chunk)
  }
  return chunks.join('')
}

describe('ExportService', () => {
  let service: ExportService

  beforeEach(() => {
    service = new ExportService()
  })

  describe('JSON export', () => {
    it('exports data as JSON', async () => {
      const result = await collectStream(service.export(sampleData, { format: 'json' }))
      const parsed = JSON.parse(result)
      expect(parsed).toHaveLength(3)
      expect(parsed[0].title).toBe('Efficacy of Protocol A')
    })

    it('exports with field filtering', async () => {
      const result = await collectStream(
        service.export(sampleData, { format: 'json', fields: ['id', 'title'] })
      )
      const parsed = JSON.parse(result)
      expect(Object.keys(parsed[0])).toEqual(['id', 'title'])
    })
  })

  describe('CSV export', () => {
    it('exports data as CSV with headers', async () => {
      const result = await collectStream(service.export(sampleData, { format: 'csv' }))
      const lines = result.trim().split('\n')
      expect(lines[0]).toContain('id')
      expect(lines[0]).toContain('title')
      expect(lines.length).toBe(4) // header + 3 rows
    })

    it('escapes fields per RFC 4180', async () => {
      const result = await collectStream(service.export(sampleData, { format: 'csv' }))
      // Field with quotes should be escaped: "quotes" -> ""quotes""
      expect(result).toContain('"Field with ""quotes"" and, commas"')
    })

    it('handles array fields in CSV', async () => {
      const result = await collectStream(service.export(sampleData, { format: 'csv' }))
      // Authors array should be joined
      expect(result).toContain('Smith, J.')
    })
  })

  describe('BibTeX export', () => {
    it('exports data as BibTeX', async () => {
      const result = await collectStream(service.export(sampleData, { format: 'bibtex' }))
      expect(result).toContain('@article{')
      expect(result).toContain('title = {Efficacy of Protocol A}')
      expect(result).toContain('author = {Smith, J. and Doe, A.}')
      expect(result).toContain('year = {2024}')
      expect(result).toContain('journal = {Clinical Research Today}')
      expect(result).toContain('doi = {10.1234/crt.2024.001}')
    })
  })

  describe('FHIR JSON export', () => {
    it('exports data as FHIR R4 Bundle', async () => {
      const result = await collectStream(service.export(sampleData, { format: 'fhir' }))
      const bundle = JSON.parse(result)
      expect(bundle.resourceType).toBe('Bundle')
      expect(bundle.type).toBe('collection')
      expect(bundle.entry).toHaveLength(3)
      expect(bundle.entry[0].resource.resourceType).toBe('ResearchStudy')
    })
  })

  describe('format registry', () => {
    it('lists supported formats', () => {
      const formats = service.getSupportedFormats()
      expect(formats).toContain('json')
      expect(formats).toContain('csv')
      expect(formats).toContain('bibtex')
      expect(formats).toContain('fhir')
    })

    it('allows registering custom formats', async () => {
      const customExporter: Exporter = {
        format: 'xml' as ExportFormat,
        async *export(data) {
          yield '<root>'
          for (const item of data) {
            yield `<item id="${(item as any).id}" />`
          }
          yield '</root>'
        },
      }
      service.registerFormat(customExporter)
      expect(service.getSupportedFormats()).toContain('xml')
      const result = await collectStream(service.export(sampleData, { format: 'xml' as ExportFormat }))
      expect(result).toContain('<root>')
      expect(result).toContain('<item id="1" />')
    })
  })

  describe('filtering', () => {
    it('filters by date range', async () => {
      const result = await collectStream(
        service.export(sampleData, {
          format: 'json',
          dateRange: {
            field: 'createdAt',
            from: '2024-01-01T00:00:00Z',
            to: '2024-12-31T23:59:59Z',
          },
        })
      )
      const parsed = JSON.parse(result)
      expect(parsed).toHaveLength(2) // only 2024 entries
      expect(parsed.every((r: any) => r.year === 2024)).toBe(true)
    })

    it('filters by specific fields', async () => {
      const result = await collectStream(
        service.export(sampleData, { format: 'json', fields: ['title', 'year'] })
      )
      const parsed = JSON.parse(result)
      expect(Object.keys(parsed[0])).toEqual(['title', 'year'])
    })
  })

  describe('streaming', () => {
    it('returns an async generator', async () => {
      const gen = service.export(sampleData, { format: 'json' })
      expect(gen[Symbol.asyncIterator]).toBeDefined()
      const { value, done } = await gen.next()
      expect(typeof value).toBe('string')
      expect(done).toBe(false)
    })

    it('streams large datasets in chunks', async () => {
      const largeData = Array.from({ length: 1000 }, (_, i) => ({
        id: String(i),
        title: `Study ${i}`,
        authors: [`Author ${i}`],
        year: 2024,
        journal: 'Test Journal',
        doi: `10.1234/test.${i}`,
        status: 'published',
        createdAt: '2024-01-01T00:00:00Z',
      }))
      const chunks: string[] = []
      for await (const chunk of service.export(largeData, { format: 'csv' })) {
        chunks.push(chunk)
      }
      // Should yield multiple chunks, not one giant string
      expect(chunks.length).toBeGreaterThan(1)
      const full = chunks.join('')
      const lines = full.trim().split('\n')
      expect(lines.length).toBe(1001) // header + 1000 rows
    })
  })

  describe('error handling', () => {
    it('throws UnsupportedFormatError for unknown format', async () => {
      const gen = service.export(sampleData, { format: 'yaml' as ExportFormat })
      await expect(collectStream(gen)).rejects.toThrow(UnsupportedFormatError)
    })

    it('UnsupportedFormatError extends ExportError', () => {
      const err = new UnsupportedFormatError('yaml')
      expect(err).toBeInstanceOf(ExportError)
      expect(err.message).toContain('yaml')
    })
  })
})
