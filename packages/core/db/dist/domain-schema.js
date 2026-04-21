/**
 * Domain Schema Registry
 * Defines types and registry for domain database schemas.
 * Used to track which route domains need DB tables and generate migrations.
 */
export const COLUMN_TYPES = ["text", "integer", "real", "blob", "json"];
export class DomainSchemaRegistry {
    constructor() {
        this.schemas = new Map();
    }
    register(schema) {
        this.schemas.set(schema.domain, schema);
    }
    getDomainSchema(domain) {
        return this.schemas.get(domain);
    }
    listDomains() {
        return Array.from(this.schemas.keys());
    }
    getUnmigratedDomains(existingTables) {
        return this.listDomains().filter((domain) => !existingTables.has(this.schemas.get(domain).tableName));
    }
}
//# sourceMappingURL=domain-schema.js.map