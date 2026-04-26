import { PDFParse as pdf } from 'pdf-parse';
import mammoth from 'mammoth';

export interface ExtractedDocument {
    title: string;
    content: string;
    metadata: {
        author?: string;
        creationDate?: string;
        pageCount?: number;
        wordCount?: number;
    };
}

/**
 * IngestionWorker (Phase I)
 * 
 * Responsible for extracting raw text from specialized file formats (PDF, DOCX).
 * Part of Milestone 1: Evidence Synthesis Hub.
 */
export class IngestionWorker {
    
    /**
     * Extracts text and metadata from a PDF Buffer.
     */
    static async extractPdf(buffer: Buffer): Promise<ExtractedDocument> {
        try {
            const parser = new (pdf as any)({ data: buffer }) as any;
            await parser.load();
            
            const textResult = await parser.getText();
            const infoResult = await parser.getInfo();
            
            await parser.destroy();
            
            return {
                title: infoResult.Title || 'Untitled PDF',
                content: textResult.text,
                metadata: {
                    author: infoResult.Author,
                    creationDate: infoResult.CreationDate,
                    pageCount: parser.doc?.numPages || 0
                }
            };
        } catch (error) {
            console.error('[INGESTION_WORKER] PDF Extraction failed:', error);
            throw new Error('Failed to parse PDF document');
        }
    }

    /**
     * Extracts text from a Word (DOCX) Buffer.
     */
    static async extractDocx(buffer: Buffer): Promise<ExtractedDocument> {
        try {
            const result = await mammoth.extractRawText({ buffer });
            
            return {
                title: 'Untitled Word Document', // Mammoth doesn't easily expose Title
                content: result.value,
                metadata: {
                    wordCount: result.value.split(/\s+/).length
                }
            };
        } catch (error) {
            console.error('[INGESTION_WORKER] DOCX Extraction failed:', error);
            throw new Error('Failed to parse DOCX document');
        }
    }

    /**
     * Unified entry point for ingestion based on mime type.
     */
    static async processFile(buffer: Buffer, fileName: string, mimeType: string): Promise<ExtractedDocument> {
        if (mimeType === 'application/pdf' || fileName.endsWith('.pdf')) {
            const doc = await this.extractPdf(buffer);
            if (doc.title === 'Untitled PDF') doc.title = fileName;
            return doc;
        }

        if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || fileName.endsWith('.docx')) {
            const doc = await this.extractDocx(buffer);
            if (doc.title === 'Untitled Word Document') doc.title = fileName;
            return doc;
        }

        throw new Error(`Unsupported file type: ${mimeType}`);
    }
}

export default IngestionWorker;
