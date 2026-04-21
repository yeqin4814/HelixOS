import { validateCustomerManifest } from './validate-manifest';
import type { CustomerManifest } from './manifest-schema';

export function runValidate(manifestJson: string): { valid: boolean; errors: string[] } {
  const manifest: CustomerManifest = JSON.parse(manifestJson);
  return validateCustomerManifest(manifest);
}
