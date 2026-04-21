/**
 * Domain Schema Registry
 * Defines types and registry for domain database schemas.
 * Used to track which route domains need DB tables and generate migrations.
 */

export const COLUMN_TYPES = ["text", "integer", "real", "blob", "json"] as const;
export type ColumnType = (typeof COLUMN_TYPES)[number];

export interface ForeignKeyRef {
    table: string;
    column: string;
}

export interface ColumnDefinition {
    name: string;
    type: ColumnType;
    primaryKey?: boolean;
    notNull?: boolean;
    unique?: boolean;
    defaultValue?: string;
    references?: ForeignKeyRef;
}

export interface IndexDefinition {
    name: string;
    columns: string[];
    unique?: boolean;
}

export interface DomainSchema {
    domain: string;
    tableName: string;
    columns: ColumnDefinition[];
    indexes?: IndexDefinition[];
    description?: string;
}

export class DomainSchemaRegistry {
    private schemas = new Map<string, DomainSchema>();

    register(schema: DomainSchema): void {
        this.schemas.set(schema.domain, schema);
    }

    getDomainSchema(domain: string): DomainSchema | undefined {
        return this.schemas.get(domain);
    }

    listDomains(): string[] {
        return Array.from(this.schemas.keys());
    }

    getUnmigratedDomains(existingTables: Set<string>): string[] {
        return this.listDomains().filter(
            (domain) => !existingTables.has(this.schemas.get(domain)!.tableName)
        );
    }
}
