import { db } from "../db";
import { logger } from "@/packages/core/agents/src/voltagent-config";
import fs from "fs";
import path from "path";

/**
 * ProvisioningService: Responsible for the "PROVISION" stage of the OMOP pipeline.
 * Encapsulates DDL translation (PostgreSQL -> SQLite) and target schema lifecycle.
 */
export class ProvisioningService {
    private ddlSourcePath: string;

    constructor(ddlPath?: string) {
        // Use a relative path from the project root for cross-environment stability
        this.ddlSourcePath = ddlPath || path.join(process.cwd(), 'infrastructure/omop/OMOPCDM_postgresql_5.4_ddl.sql');
    }

    /**
     * Provisions the full OMOP 5.4 Target Schema by parsing the provided DDL.
     * Maps PostgreSQL dialects to SQLite/Turso.
     */
    async provisionTargetSchema(): Promise<{ success: boolean; tablesCreated: number }> {
        logger.info(`[ProvisioningService] Initializing OMOP Target Schema from: ${this.ddlSourcePath}`);

        try {
            if (!fs.existsSync(this.ddlSourcePath)) {
                throw new Error(`DDL source not found at: ${this.ddlSourcePath}`);
            }

            let ddl = fs.readFileSync(this.ddlSourcePath, 'utf8');

            // 1. Clean DDL: Remove PostgreSQL-specific hints and variables
            ddl = ddl.replace(/@cdmDatabaseSchema\./g, 'omop_');
            ddl = ddl.replace(/--HINT.*/g, '');
            
            // 2. Dialect Translation: PostgreSQL -> SQLite
            ddl = ddl.replace(/\bvarchar\(\d+\)/gi, 'TEXT');
            ddl = ddl.replace(/\binteger\b/gi, 'INTEGER');
            ddl = ddl.replace(/\bbigint\b/gi, 'INTEGER');
            ddl = ddl.replace(/\bTIMESTAMP\b/gi, 'TEXT');
            ddl = ddl.replace(/\bdate\b/gi, 'TEXT');
            ddl = ddl.replace(/\bnumeric\b/gi, 'REAL');
            ddl = ddl.replace(/\bserial\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
            
            // Special handling for OMOP PKs in SQLite to ensure valid autoincrement
            ddl = ddl.replace(/(\(\s*\w+_id)\s+integer\s+not\s+null/gi, '$1 INTEGER PRIMARY KEY AUTOINCREMENT');
            ddl = ddl.replace(/(\(\s*\w+_id)\s+INTEGER\s+NOT\s+NULL/gi, '$1 INTEGER PRIMARY KEY AUTOINCREMENT');

            const statements = ddl.split(';')
                .map((s: string) => s.trim())
                .filter((s: string) => s.length > 0 && s.toUpperCase().includes('CREATE TABLE'))
                .map((s: string) => {
                    const stmt = s.replace(/create table/gi, 'CREATE TABLE IF NOT EXISTS');
                    // Ensure each gold table has a lineage hook for traceability
                    return stmt.replace(/\s*\)$/, ', source_lineage_id INTEGER)');
                });

            for (const stmt of statements) {
                const tableNameMatch = stmt.match(/create table if not exists\s+(\w+)/i);
                if (tableNameMatch) {
                    await db.execute(`DROP TABLE IF EXISTS ${tableNameMatch[1]}`);
                }
                await db.execute(stmt);
            }

            logger.info(`[ProvisioningService] Successfully provisioned ${statements.length} OMOP tables.`);
            return { success: true, tablesCreated: statements.length };
        } catch (err: any) {
            logger.error('[ProvisioningService] DDL Execution Failed:', err);
            throw new Error(`Schema provisioning failed: ${err.message}`);
        }
    }

    /**
     * Resets the gold schema safely.
     */
    async resetTargetSchema(): Promise<void> {
        logger.warn("[ProvisioningService] Resetting target schema - data loss imminent!");
        const tables = await db.query("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'omop_%'") as any[];
        for (const table of tables) {
            await db.execute(`DROP TABLE IF EXISTS ${table.name}`);
        }
    }
}

export const provisioningService = new ProvisioningService();
