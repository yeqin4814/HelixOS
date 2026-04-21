import { describe, it, expect, beforeEach } from 'vitest'
import {
    DomainSchemaRegistry,
    DomainSchema,
    ColumnDefinition,
} from "@/lib/db/domain-schema";
import {
    validateSchema,
    generateMigrationSQL,
} from "@/lib/db/schema-validator";

describe("DomainSchemaRegistry", () => {
    let registry: DomainSchemaRegistry;

    beforeEach(() => {
        registry = new DomainSchemaRegistry();
    });

    const validSchema: DomainSchema = {
        domain: "contracts",
        tableName: "contracts",
        columns: [
            { name: "id", type: "text", primaryKey: true },
            { name: "title", type: "text", notNull: true },
            { name: "status", type: "text", notNull: true, defaultValue: "'draft'" },
            { name: "created_at", type: "text", notNull: true },
        ],
    };

    describe("register and retrieve", () => {
        it("registers a domain schema and retrieves it", () => {
            registry.register(validSchema);
            expect(registry.getDomainSchema("contracts")).toEqual(validSchema);
        });

        it("returns undefined for unregistered domain", () => {
            expect(registry.getDomainSchema("nonexistent")).toBeUndefined();
        });

        it("lists all registered domains", () => {
            registry.register(validSchema);
            registry.register({ ...validSchema, domain: "policies", tableName: "policies" });
            expect(registry.listDomains()).toEqual(["contracts", "policies"]);
        });

        it("overwrites existing registration for same domain", () => {
            registry.register(validSchema);
            const updated = { ...validSchema, tableName: "contracts_v2" };
            registry.register(updated);
            expect(registry.getDomainSchema("contracts")?.tableName).toBe("contracts_v2");
        });
    });

    describe("getUnmigratedDomains", () => {
        it("returns domains without existing tables", () => {
            registry.register(validSchema);
            registry.register({ ...validSchema, domain: "policies", tableName: "policies" });
            const existingTables = new Set(["contracts"]);
            expect(registry.getUnmigratedDomains(existingTables)).toEqual(["policies"]);
        });

        it("returns all domains when no tables exist", () => {
            registry.register(validSchema);
            expect(registry.getUnmigratedDomains(new Set())).toEqual(["contracts"]);
        });

        it("returns empty when all domains have tables", () => {
            registry.register(validSchema);
            expect(registry.getUnmigratedDomains(new Set(["contracts"]))).toEqual([]);
        });
    });
});

describe("validateSchema", () => {
    it("passes for a valid schema", () => {
        const schema: DomainSchema = {
            domain: "contracts",
            tableName: "contracts",
            columns: [{ name: "id", type: "text", primaryKey: true }],
        };
        expect(validateSchema(schema)).toEqual({ valid: true, errors: [] });
    });

    it("fails when tableName is missing", () => {
        const schema = { domain: "x", columns: [{ name: "id", type: "text" }] } as unknown as DomainSchema;
        const result = validateSchema(schema);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain("tableName is required");
    });

    it("fails when columns is empty", () => {
        const schema: DomainSchema = { domain: "x", tableName: "x", columns: [] };
        const result = validateSchema(schema);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain("at least one column is required");
    });

    it("fails when columns is missing", () => {
        const schema = { domain: "x", tableName: "x" } as unknown as DomainSchema;
        const result = validateSchema(schema);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain("columns is required");
    });

    it("fails when domain is missing", () => {
        const schema = { tableName: "x", columns: [{ name: "id", type: "text" }] } as unknown as DomainSchema;
        const result = validateSchema(schema);
        expect(result.valid).toBe(false);
        expect(result.errors).toContain("domain is required");
    });

    it("fails for invalid column type", () => {
        const schema: DomainSchema = {
            domain: "x",
            tableName: "x",
            columns: [{ name: "id", type: "varchar" as any }],
        };
        const result = validateSchema(schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0]).toMatch(/invalid column type.*varchar/i);
    });

    it("fails when column name is empty", () => {
        const schema: DomainSchema = {
            domain: "x",
            tableName: "x",
            columns: [{ name: "", type: "text" }],
        };
        const result = validateSchema(schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0]).toMatch(/column name/i);
    });

    it("validates foreign key references format", () => {
        const schema: DomainSchema = {
            domain: "x",
            tableName: "x",
            columns: [
                { name: "id", type: "text", primaryKey: true },
                { name: "ref_id", type: "text", references: { table: "", column: "id" } },
            ],
        };
        const result = validateSchema(schema);
        expect(result.valid).toBe(false);
        expect(result.errors[0]).toMatch(/foreign key.*ref_id/i);
    });
});

describe("generateMigrationSQL", () => {
    it("generates CREATE TABLE with basic columns", () => {
        const schema: DomainSchema = {
            domain: "contracts",
            tableName: "contracts",
            columns: [
                { name: "id", type: "text", primaryKey: true },
                { name: "title", type: "text", notNull: true },
            ],
        };
        const sql = generateMigrationSQL(schema);
        expect(sql).toContain("CREATE TABLE IF NOT EXISTS contracts");
        expect(sql).toContain("id TEXT PRIMARY KEY");
        expect(sql).toContain("title TEXT NOT NULL");
    });

    it("supports all column types: text, integer, real, blob, json", () => {
        const schema: DomainSchema = {
            domain: "test",
            tableName: "test_types",
            columns: [
                { name: "a", type: "text" },
                { name: "b", type: "integer" },
                { name: "c", type: "real" },
                { name: "d", type: "blob" },
                { name: "e", type: "json" },
            ],
        };
        const sql = generateMigrationSQL(schema);
        expect(sql).toContain("a TEXT");
        expect(sql).toContain("b INTEGER");
        expect(sql).toContain("c REAL");
        expect(sql).toContain("d BLOB");
        // json stored as TEXT in SQLite
        expect(sql).toContain("e TEXT");
    });

    it("includes DEFAULT values", () => {
        const schema: DomainSchema = {
            domain: "x",
            tableName: "x",
            columns: [
                { name: "status", type: "text", defaultValue: "'active'" },
            ],
        };
        const sql = generateMigrationSQL(schema);
        expect(sql).toContain("DEFAULT 'active'");
    });

    it("includes FOREIGN KEY constraints", () => {
        const schema: DomainSchema = {
            domain: "x",
            tableName: "x",
            columns: [
                { name: "id", type: "text", primaryKey: true },
                { name: "parent_id", type: "text", references: { table: "parents", column: "id" } },
            ],
        };
        const sql = generateMigrationSQL(schema);
        expect(sql).toContain("FOREIGN KEY (parent_id) REFERENCES parents(id)");
    });

    it("includes UNIQUE constraint", () => {
        const schema: DomainSchema = {
            domain: "x",
            tableName: "x",
            columns: [
                { name: "email", type: "text", unique: true },
            ],
        };
        const sql = generateMigrationSQL(schema);
        expect(sql).toContain("email TEXT UNIQUE");
    });

    it("includes indexes when specified", () => {
        const schema: DomainSchema = {
            domain: "x",
            tableName: "items",
            columns: [{ name: "id", type: "text", primaryKey: true }],
            indexes: [{ columns: ["status", "created_at"], name: "idx_items_status_date" }],
        };
        const sql = generateMigrationSQL(schema);
        expect(sql).toContain("CREATE INDEX IF NOT EXISTS idx_items_status_date ON items (status, created_at)");
    });
});
