import type { CustomerManifest } from './manifest-schema';
export declare function generatePackageJson(manifest: CustomerManifest): {
    name: string;
    version: string;
    private: boolean;
    scripts: {
        build: string;
        start: string;
    };
    dependencies: Record<string, string>;
};
//# sourceMappingURL=generate-package-json.d.ts.map