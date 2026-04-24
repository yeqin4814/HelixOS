import type { ModuleManifest } from '@helix/plugins';
export interface GeneratedFile {
    path: string;
    content: string;
}
export declare function generateRouteFiles(modules: ModuleManifest[]): GeneratedFile[];
//# sourceMappingURL=generate-routes.d.ts.map