import { describe, it, expect, beforeEach, vi } from "vitest";
import { IngestionService } from "@/lib/etl/IngestionService";
import { QualityChecker } from "@/lib/etl/QualityChecker";
import { ProvisioningService } from "@/lib/etl/ProvisioningService";
import { ClinicalMapper } from "@/lib/etl/ClinicalMapper";
import { db } from "@/lib/db";
import fs from "fs";

// Mock the db to avoid real file system / network calls during unit tests
vi.mock("@/lib/db", () => ({
    db: {
        execute: vi.fn().mockResolvedValue({ success: true }),
        query: vi.fn().mockImplementation(async (sql: string) => {
            if (sql.includes("PRAGMA table_info")) {
                return [{ name: "vaf" }, { name: "measurement_date" }, { name: "person_id" }, { name: "gender_concept_id" }, { name: "year_of_birth" }, { name: "condition_concept_id" }, { name: "condition_start_date" }];
            }
            if (sql.includes("SELECT name FROM sqlite_master")) {
                return [{ name: "omop_person" }];
            }
            return [{ count: 0 }];
        }),
    }
}));

vi.mock("@/lib/vectors/schema-vector-service", () => ({
    SchemaVectorService: {
        search: vi.fn().mockResolvedValue([{ metadata: { name: 'MEASUREMENT', description: 'Standard table' } }]),
    }
}));

// Mock fs for ProvisioningService
vi.mock("fs", async () => {
    const actual = await vi.importActual<typeof import("fs")>("fs");
    const mockFs = {
        ...actual,
        existsSync: vi.fn().mockReturnValue(true),
        readFileSync: vi.fn().mockReturnValue("CREATE TABLE @cdmDatabaseSchema.person (person_id integer not null, gender_concept_id integer);"),
    };
    return {
        ...mockFs,
        default: mockFs
    };
});

describe("OMOP Hardened Services", () => {
    
    describe("IngestionService", () => {
        const ingestion = new IngestionService();

        it("should sanitize table names and columns during upload", async () => {
            const ingestion = new IngestionService();
            const spy = vi.spyOn(db, "execute");
            
            await ingestion.uploadStagingData("patient data ", ["First Name"], [["John"]]);
            
            // Verifying that CREATE TABLE and INSERT were called with sanitized names
            const calls = spy.mock.calls.map(c => c[0]);
            expect(calls.some(c => c.includes("CREATE TABLE \"upld_patient_data_\""))).toBe(true);
            expect(calls.some(c => c.includes('"first_name" TEXT'))).toBe(true);
            expect(calls.some(c => c.includes('INSERT INTO "upld_patient_data_\" ("first_name")'))).toBe(true);
        });

        it("should handle multi-row inserts in batches", async () => {
            const ingestion = new IngestionService();
            const spy = vi.spyOn(db, "execute");
            
            const rows = Array(10).fill(["Value"]);
            await ingestion.uploadStagingData("test_table", ["col1"], rows);
            
            const calls = spy.mock.calls.map(c => c[0]);
            expect(calls.some(c => c.includes("INSERT INTO \"upld_test_table\""))).toBe(true);
        });
    });

    describe("QualityChecker", () => {
        const quality = new QualityChecker();

        it("should execute VAF integrity rules for measurement tables", async () => {
            const results = await quality.executeDQDRules(["omop_measurement"]);
            const vafRule = results.details.find((r: any) => r.type === "PLAUSIBILITY_GENOMIC");
            expect(vafRule).toBeDefined();
            expect(vafRule?.status).toBe("PASS");
        });
    });

    describe("ProvisioningService", () => {
        const provisioning = new ProvisioningService();

        it("should translate PostgreSQL types to SQLite INTEGER for clinical data and add lineage", async () => {
            const spy = vi.spyOn(db, "execute");
            await provisioning.provisionTargetSchema();
            
            const calls = spy.mock.calls.map(c => c[0]);
            expect(calls.some(c => c.includes("CREATE TABLE IF NOT EXISTS omop_person"))).toBe(true);
            expect(calls.some(c => c.includes("person_id INTEGER PRIMARY KEY AUTOINCREMENT"))).toBe(true);
            expect(calls.some(c => c.includes("source_lineage_id INTEGER"))).toBe(true);
        });
    });

    describe("ClinicalMapper", () => {
        it("should ensure rationale schema exists before committing", async () => {
            const mapper = new ClinicalMapper();
            const spy = vi.spyOn(db, "execute");
            
            await mapper.bulkApproveAndCommit([{
                source_value: "C44.9",
                proposed_concept_id: 443392,
                confidence_score: 0.99
            }], "test_user");

            expect(spy).toHaveBeenCalledWith(expect.stringContaining("CREATE TABLE IF NOT EXISTS concept_rationale"));
        });
    });
});
