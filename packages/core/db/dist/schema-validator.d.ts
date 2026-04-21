/**
 * Schema Validator & Migration SQL Generator
 * Validates DomainSchema objects and produces CREATE TABLE SQL for SQLite/Turso.
 */
import { DomainSchema } from "./domain-schema";
export interface ValidationResult {
    valid: boolean;
    errors: string[];
}
export declare function validateSchema(schema: DomainSchema): ValidationResult;
export declare function generateMigrationSQL(schema: DomainSchema): string;
//# sourceMappingURL=schema-validator.d.ts.map