import { validateCustomerManifest } from './validate-manifest';
export function runValidate(manifestJson) {
    const manifest = JSON.parse(manifestJson);
    return validateCustomerManifest(manifest);
}
//# sourceMappingURL=cli.js.map