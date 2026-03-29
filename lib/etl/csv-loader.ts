import fs from "fs";
import path from "path";
import Papa from "papaparse";
import { db } from "../db/index.js";

/**
 * CsvLoader
 * Utility for loading Synthea CSVs into staging tables for the OMOP Declarative Engine.
 */
export class CsvLoader {
    /**
     * Load a CSV file into a staging table.
     * Automatically creates the table if it doesn't exist based on CSV headers.
     * @param filePath Path to the CSV file
     * @param tableName Name of the target SQL table
     */
    async load(filePath: string, tableName: string): Promise<number> {
        console.log(`>>> LOADING CSV: ${filePath} -> ${tableName}`);
        
        const content = fs.readFileSync(filePath, "utf-8");
        const parseResult = Papa.parse(content, {
            header: true,
            skipEmptyLines: true
        });

        const records: any[] = parseResult.data;

        if (records.length === 0) return 0;

        // 1. Create Staging Table based on headers
        const headers = Object.keys(records[0]);
        const columnsDef = headers.map(h => `"${h}" TEXT`).join(", ");
        
        await db.execute(`DROP TABLE IF EXISTS ${tableName}`);
        await db.execute(`CREATE TABLE ${tableName} (internal_id INTEGER PRIMARY KEY AUTOINCREMENT, ${columnsDef})`);

        // 2. Batch Insert
        const placeholders = headers.map(() => "?").join(", ");
        const insertSql = `INSERT INTO ${tableName} (${headers.map(h => `"${h}"`).join(", ")}) VALUES (${placeholders})`;

        const batchSize = 1000;
        for (let i = 0; i < records.length; i += batchSize) {
            const batch = records.slice(i, i + batchSize);
            for (const record of batch) {
                const values = headers.map(h => record[h]);
                await db.execute(insertSql, values);
            }
        }

        console.log(`>>> COMPLETED: ${records.length} records loaded into ${tableName}`);
        return records.length;
    }
}

export const csvLoader = new CsvLoader();
