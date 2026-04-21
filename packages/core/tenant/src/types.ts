/** Branded tenant identifier */
export type TenantId = string;

export interface TenantConfig {
    tenantId: TenantId;
    displayName?: string;
    databaseUrl?: string; // future: per-tenant DB
    createdAt?: Date;
}

export interface ITenantContext {
    readonly tenantId: TenantId;
}
