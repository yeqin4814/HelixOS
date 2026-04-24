const CORE_DEPS = {
    '@helix/ui': 'workspace:*',
    '@helix/db': 'workspace:*',
    '@helix/auth': 'workspace:*',
    '@helix/shell': 'workspace:*',
    '@helix/plugins': 'workspace:*',
    'next': '^16.0.0',
    'react': '^19.0.0',
    'react-dom': '^19.0.0',
};
export function generatePackageJson(manifest) {
    const dependencies = Object.assign({}, CORE_DEPS);
    for (const mod of manifest.modules) {
        const match = mod.match(/^(@helix\/[\w-]+)@(.+)$/);
        if (match) {
            dependencies[match[1]] = match[2];
        }
    }
    return {
        name: `helix-${manifest.customer.id}`,
        version: '1.0.0',
        private: true,
        scripts: {
            build: 'next build',
            start: 'next start',
        },
        dependencies,
    };
}
//# sourceMappingURL=generate-package-json.js.map