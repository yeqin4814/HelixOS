export class TenantError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "TenantError";
    }
}

export class InvalidTenantError extends TenantError {
    constructor(tenantId: string) {
        super(`Invalid tenant ID: "${tenantId}". Must be non-empty, alphanumeric with hyphens only.`);
        this.name = "InvalidTenantError";
    }
}

export class TenantContextError extends TenantError {
    constructor(message: string) {
        super(message);
        this.name = "TenantContextError";
    }
}
