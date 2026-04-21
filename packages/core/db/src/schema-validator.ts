/**
 * Schema Validator & Migration SQL Generator
 * Validates DomainSchema objects and produces CREATE TABLE SQL for SQLite/Turso.
 */

import { DomainSchema, COLUMN_TYPES, ColumnType } from "./domain-schema";

export interface ValidationResult {
    valid: boolean;
    errors: string[];
}

export function validateSchema(schema: DomainSchema): ValidationResult {
    const errors: string[] = [];

    if (!schema.domain) errors.push("domain is required");
    if (!schema.tableName) errors.push("tableName is required");
    if (!schema.columns) {
        errors.push("columns is required");
        return { valid: false, errors };
    }
    if (schema.columns.length === 0) errors.push("at least one column is required");

    for (const col of schema.columns) {
        if (!col.name) {
            errors.push("column name is required");
        }
        if (!COLUMN_TYPES.includes(col.type as ColumnType)) {
            errors.push(`invalid column type '${col.type}' for column '${col.name}'`);
        }
        if (col.references) {
            if (!col.references.table || !col.references.column) {
                errors.push(`foreign key reference for '${col.name}' must specify table and column`);
            }
        }
    }

    return { valid: errors.length === 0, errors };
}

const SQL_TYPE_MAP: Record<string, string> = {
    text: "TEXT",
    integer: "INTEGER",
    real: "REAL",
    blob: "BLOB",
    json: "TEXT", // SQLite stores JSON as TEXT
};

export function generateMigrationSQL(schema: DomainSchema): string {
    const foreignKeys: string[] = [];
    const columnDefs = schema.columns.map((col) => {
        const parts = [col.name, SQL_TYPE_MAP[col.type] || "TEXT"];
        if (col.primaryKey) parts.push("PRIMARY KEY");
        if (col.notNull) parts.push("NOT NULL");
        if (col.unique) parts.push("UNIQUE");
        if (col.defaultValue !== undefined) parts.push(`DEFAULT ${col.defaultValue}`);
        if (col.references) {
            foreignKeys.push(
                `FOREIGN KEY (${col.name}) REFERENCES ${col.references.table}(${col.references.column})`
            );
        }
        return `    ${parts.join(" ")}`;
    });

    const allDefs = [...columnDefs, ...foreignKeys.map((fk) => `    ${fk}`)];
    const lines = [
        `CREATE TABLE IF NOT EXISTS ${schema.tableName} (`,
        allDefs.join(",\n"),
        `);`,
    ];

    if (schema.indexes?.length) {
        for (const idx of schema.indexes) {
            const unique = idx.unique ? "UNIQUE " : "";
            lines.push(
                `CREATE ${unique}INDEX IF NOT EXISTS ${idx.name} ON ${schema.tableName} (${idx.columns.join(", ")});`
            );
        }
    }

    return lines.join("\n");
}
