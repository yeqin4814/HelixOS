/**
 * Domain Schema Registry
 * Defines types and registry for domain database schemas.
 * Used to track which route domains need DB tables and generate migrations.
 */
export declare const COLUMN_TYPES: readonly ["text", "integer", "real", "blob", "json"];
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
export declare class DomainSchemaRegistry {
    private schemas;
    register(schema: DomainSchema): void;
    getDomainSchema(domain: string): DomainSchema | undefined;
    listDomains(): string[];
    getUnmigratedDomains(existingTables: Set<string>): string[];
}
//# sourceMappingURL=domain-schema.d.ts.map