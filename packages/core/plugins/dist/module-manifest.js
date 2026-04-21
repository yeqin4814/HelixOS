const SEMVER_RE = /^\d+\.\d+\.\d+(-[\w.]+)?$/;
export function validateManifest(manifest) {
    const errors = [];
    if (!manifest.id || manifest.id.trim() === '') {
        errors.push('id is required');
    }
    if (!manifest.name || manifest.name.trim() === '') {
        errors.push('name is required');
    }
    if (!SEMVER_RE.test(manifest.version)) {
        errors.push(`version "${manifest.version}" is not valid semver`);
    }
    for (const nav of manifest.navigation) {
        if (!nav.name || nav.name.trim() === '') {
            errors.push('navigation entry name is required');
        }
        if (!nav.href.startsWith('/')) {
            errors.push(`navigation href "${nav.href}" must start with /`);
        }
    }
    const routePaths = manifest.routes.map(r => r.path);
    const uniquePaths = new Set(routePaths);
    if (uniquePaths.size !== routePaths.length) {
        errors.push('routes contain duplicate paths');
    }
    for (const route of manifest.routes) {
        if (!route.path.startsWith('/')) {
            errors.push(`route path "${route.path}" must start with /`);
        }
    }
    return { valid: errors.length === 0, errors };
}
//# sourceMappingURL=module-manifest.js.map