import type { CustomerManifest } from './manifest-schema';
export interface ValidationResult {
    valid: boolean;
    errors: string[];
}
export type ValidationRule = (manifest: CustomerManifest) => string | null;
export declare function validateCustomerManifest(manifest: CustomerManifest, extraRules?: ValidationRule[]): ValidationResult;
//# sourceMappingURL=validate-manifest.d.ts.map