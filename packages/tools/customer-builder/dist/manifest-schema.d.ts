export type CloudProvider = 'aws' | 'azure' | 'gcp';
export type CustomerTier = 'starter' | 'professional' | 'enterprise';
export interface CustomerInfo {
    id: string;
    name: string;
    tier: CustomerTier;
    cloud: CloudProvider;
    region: string;
}
export interface CustomerBranding {
    logoUrl?: string;
    primaryColor?: string;
    appName: string;
}
export interface CustomerManifest {
    customer: CustomerInfo;
    modules: string[];
    suites: string[];
    personas: string[];
    branding: CustomerBranding;
    features: Record<string, unknown>;
    env: Record<string, string>;
}
//# sourceMappingURL=manifest-schema.d.ts.map