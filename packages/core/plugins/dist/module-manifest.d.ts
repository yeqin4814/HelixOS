export type Persona = 'president' | 'admin' | 'operations_lead' | 'business_user' | 'cdo' | 'scientist' | 'medtech_user';
export interface NavigationEntry {
    name: string;
    href: string;
    icon: string;
    section: 'Discover' | 'Workspace';
    personas: Persona[];
    sortOrder?: number;
    items?: {
        name: string;
        href: string;
        icon: string;
    }[];
}
export interface RouteEntry {
    path: string;
    component: string;
}
export interface ApiRouteEntry {
    path: string;
    handler: string;
}
export interface EventContract {
    publishes: string[];
    subscribes: string[];
}
export interface ModuleManifest {
    id: string;
    name: string;
    version: string;
    description: string;
    navigation: NavigationEntry[];
    routes: RouteEntry[];
    apiRoutes: ApiRouteEntry[];
    migrations: string[];
    requires: string[];
    dependencies: Record<string, string>;
    personas: Persona[];
    events: EventContract;
}
export interface ValidationResult {
    valid: boolean;
    errors: string[];
}
export declare function validateManifest(manifest: ModuleManifest): ValidationResult;
//# sourceMappingURL=module-manifest.d.ts.map