import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Document, Packer, Paragraph, TextRun } from 'docx'
import { db, createSafetyRepository } from '@/packages/core/db/src'
import type { PVRole, SafetyExportArtifact, SafetyRepository } from '@helix/core-domain'
import { SafetyAuditService } from '@/lib/services/safety/audit-service'

export interface SignalExportMetric {
  label: string
  value: string
}

export interface SignalExportCitation {
  id: string
  label: string
}

export interface SignalExportSummary {
  signalId: string
  product: string
  event: string
  sourceVersion: string
  state: string
  rationale: string
  exportTimestamp: string
  metrics: SignalExportMetric[]
  citations: SignalExportCitation[]
}

export interface GenerateSignalExportInput {
  signalId: string
  exportFormat: 'PDF' | 'DOCX'
  actor: string
  actorRole: PVRole
}

export interface GenerateSignalExportResult {
  artifact: SafetyExportArtifact
  summary: SignalExportSummary
}

function escapePdfText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function buildPdfBuffer(summary: SignalExportSummary) {
  const lines = [
    `Safety Reviewer Summary`,
    `Signal: ${summary.signalId}`,
    `Product: ${summary.product}`,
    `Event: ${summary.event}`,
    `Source version: ${summary.sourceVersion}`,
    `State: ${summary.state}`,
    `Rationale: ${summary.rationale}`,
    `Exported at: ${summary.exportTimestamp}`,
    ...summary.metrics.map((metric) => `${metric.label}: ${metric.value}`),
    ...summary.citations.map((citation, index) => `Citation ${index + 1}: ${citation.label}`),
  ]

  const contentStream = ['BT', '/F1 12 Tf', '50 780 Td']
  lines.forEach((line, index) => {
    if (index > 0) {
      contentStream.push('0 -18 Td')
    }
    contentStream.push(`(${escapePdfText(line)}) Tj`)
  })
  contentStream.push('ET')
  const stream = contentStream.join('\n')

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj`,
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'))
    pdf += `${object}\n`
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8')
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let index = 1; index < offsets.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  return Buffer.from(pdf, 'utf8')
}

async function buildDocxBuffer(summary: SignalExportSummary) {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ children: [new TextRun({ text: 'Safety Reviewer Summary', bold: true, size: 32 })] }),
          new Paragraph(`Signal: ${summary.signalId}`),
          new Paragraph(`Product: ${summary.product}`),
          new Paragraph(`Event: ${summary.event}`),
          new Paragraph(`Source version: ${summary.sourceVersion}`),
          new Paragraph(`State: ${summary.state}`),
          new Paragraph(`Rationale: ${summary.rationale}`),
          new Paragraph(`Exported at: ${summary.exportTimestamp}`),
          new Paragraph({ children: [new TextRun({ text: 'Metrics', bold: true })] }),
          ...summary.metrics.map((metric) => new Paragraph(`${metric.label}: ${metric.value}`)),
          new Paragraph({ children: [new TextRun({ text: 'Citations', bold: true })] }),
          ...summary.citations.map((citation, index) => new Paragraph(`[${index + 1}] ${citation.label}`)),
        ],
      },
    ],
  })

  return Packer.toBuffer(doc)
}

export class SafetyExportService {
  private readonly auditService: SafetyAuditService

  constructor(
    private readonly repo: SafetyRepository = createSafetyRepository(db),
    private readonly outputDir: string = join(process.cwd(), 'artifacts', 'safety-exports'),
    auditService?: SafetyAuditService,
  ) {
    this.auditService = auditService ?? new SafetyAuditService(repo)
  }

  async generateSignalExport(input: GenerateSignalExportInput): Promise<GenerateSignalExportResult> {
    const signal = await this.repo.getCandidateSignal(input.signalId)
    if (!signal) {
      throw new Error(`Signal ${input.signalId} not found`)
    }

    const [sourceVersion, products, events, literatureLinks] = await Promise.all([
      this.repo.getSourceVersion(signal.sourceVersionId),
      this.repo.listMonitoredProducts(),
      this.repo.listMonitoredEvents(),
      this.repo.listLinksForSignal(input.signalId),
    ])

    const product = products.find((entry) => entry.id === signal.productId)
    const event = events.find((entry) => entry.id === signal.eventId)
    if (!product || !event || !sourceVersion) {
      throw new Error(`Signal ${input.signalId} is missing export context`)
    }

    const citations = literatureLinks
      .filter((entry) => entry.status !== 'rejected')
      .sort((left, right) => (right.relevanceScore ?? 0) - (left.relevanceScore ?? 0))
      .map((entry) => ({
        id: entry.id,
        label: entry.pubmedId ? `${entry.title} (PMID ${entry.pubmedId})` : entry.title,
      }))

    const exportedAt = new Date()
    const summary: SignalExportSummary = {
      signalId: signal.id,
      product: product.name,
      event: event.meddraPreferredTerm,
      sourceVersion: sourceVersion.sourceVersion,
      state: signal.state,
      rationale: signal.notes ?? 'No reviewer rationale recorded.',
      exportTimestamp: exportedAt.toISOString(),
      metrics: [
        { label: 'FAERS count', value: String(signal.faeers_count) },
        { label: 'Literature count', value: String(signal.literature_count) },
        { label: 'Confidence', value: signal.confidence.toFixed(2) },
      ],
      citations,
    }

    await mkdir(this.outputDir, { recursive: true })
    const extension = input.exportFormat === 'PDF' ? 'pdf' : 'docx'
    const fileName = `${signal.id.toLowerCase()}-review-summary.${extension}`
    const storagePath = join(this.outputDir, fileName)
    const fileBuffer = input.exportFormat === 'PDF'
      ? buildPdfBuffer(summary)
      : await buildDocxBuffer(summary)

    await writeFile(storagePath, fileBuffer)

    const artifact = await this.repo.createExportArtifact({
      signalIds: [signal.id],
      exportFormat: input.exportFormat,
      exportedBy: input.actor,
      exportedAt,
      fileName,
      storagePath,
    })

    await this.auditService.recordExportAction({
      actor: input.actor,
      actorRole: input.actorRole,
      signalId: signal.id,
      artifactId: artifact.id,
      exportFormat: input.exportFormat,
      fileName: artifact.fileName,
    })

    return { artifact, summary }
  }
}

export const safetyExportService = new SafetyExportService()