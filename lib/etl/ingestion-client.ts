import Papa from "papaparse";
import { sanitizeStagingTableName } from "./types";

export interface IngestionChunkOptions {
    tableName: string;
    onProgress?: (progress: number) => void;
    chunkSize?: number;
}

export class IngestionClient {
    static CHUNK_SIZE = 10000;

    /**
     * Processes a CSV string in chunks and uploads to the OMOP API.
     */
    static async processAndUploadCsv(
        csvText: string, 
        fileName: string, 
        options: IngestionChunkOptions
    ): Promise<string> {
        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: async (results) => {
                    const data = results.data as any[];
                    if (data.length === 0) {
                        return reject(new Error("Empty or invalid format"));
                    }

                    const columns = Object.keys(data[0]);
                    const allRows = data.map(r => columns.map(c => r[c]));
                    const { tableName, onProgress, chunkSize = this.CHUNK_SIZE } = options;

                    try {
                        // 1. Initial Upload (First Chunk)
                        const firstChunk = allRows.slice(0, Math.min(chunkSize, allRows.length));
                        await this.uploadChunk(tableName, columns, firstChunk, true);
                        
                        let uploadedRows = firstChunk.length;
                        if (onProgress) onProgress((uploadedRows / allRows.length) * 100);

                        // 2. Sequential Upload of remaining chunks
                        for (let i = chunkSize; i < allRows.length; i += chunkSize) {
                            const chunk = allRows.slice(i, i + chunkSize);
                            await this.uploadChunk(tableName, columns, chunk, false);
                            uploadedRows += chunk.length;
                            if (onProgress) onProgress((uploadedRows / allRows.length) * 100);
                        }

                        resolve(tableName);
                    } catch (err) {
                        reject(err);
                    }
                },
                error: (err: any) => reject(new Error(err.message))
            });
        });
    }

    private static async uploadChunk(tableName: string, columns: string[], rows: any[][], isFirst: boolean) {
        const res = await fetch('/api/omop', {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: 'upload',
                tableName,
                columns,
                rows,
                isFirstChunk: isFirst
            })
        });
        if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`[IngestionClient] Failed to upload ${isFirst ? 'initial' : 'subsequent'} chunk for table "${tableName}": ${errorText}`);
        }
    }

    /**
     * Sanitizes a filename into a safe database table name.
     */
    static sanitizeTableName(fileName: string): string {
        return sanitizeStagingTableName(fileName);
    }
}
