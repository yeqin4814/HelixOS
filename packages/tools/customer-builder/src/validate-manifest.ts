import type { CustomerManifest, CloudProvider, CustomerTier } from './manifest-schema';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export type ValidationRule = (manifest: CustomerManifest) => string | null;

const VALID_CLOUDS: CloudProvider[] = ['aws', 'azure', 'gcp'];
const VALID_TIERS: CustomerTier[] = ['starter', 'professional', 'enterprise'];
const MODULE_RE = /^@helix\/[\w-]+@[\^~]?\d+\.\d+\.\d+/;
const SUITE_RE = /^@helix\/suite-[\w-]+$/;

const rules: ValidationRule[] = [
  (m) => (!m.customer.id || m.customer.id.trim() === '') ? 'customer.id is required' : null,
  (m) => (!m.customer.name || m.customer.name.trim() === '') ? 'customer.name is required' : null,
  (m) => !VALID_CLOUDS.includes(m.customer.cloud) ? `customer.cloud must be one of: ${VALID_CLOUDS.join(', ')}` : null,
  (m) => !VALID_TIERS.includes(m.customer.tier) ? `customer.tier must be one of: ${VALID_TIERS.join(', ')}` : null,
  (m) => (m.modules.length === 0 && m.suites.length === 0) ? 'at least one module or suite is required' : null,
  (m) => {
    const errors: string[] = [];
    for (const mod of m.modules) {
      if (!MODULE_RE.test(mod)) {
        errors.push(`invalid module format: "${mod}" — expected @helix/<name>@<version>`);
      }
    }
    return errors.length > 0 ? errors.join('\n') : null;
  },
  (m) => {
    const errors: string[] = [];
    for (const suite of m.suites) {
      if (!SUITE_RE.test(suite)) {
        errors.push(`invalid suite format: "${suite}" — expected @helix/suite-<name>`);
      }
    }
    return errors.length > 0 ? errors.join('\n') : null;
  },
];

export function validateCustomerManifest(
  manifest: CustomerManifest,
  extraRules: ValidationRule[] = [],
): ValidationResult {
  const allRules = [...rules, ...extraRules];
  const errors: string[] = [];

  for (const rule of allRules) {
    const result = rule(manifest);
    if (result !== null) {
      // A rule may return multiple errors separated by newlines
      for (const line of result.split('\n')) {
        if (line) errors.push(line);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
