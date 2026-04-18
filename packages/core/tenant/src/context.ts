import { AsyncLocalStorage } from "node:async_hooks";
import type { TenantId, ITenantContext } from "./types";
import { InvalidTenantError, TenantContextError } from "./errors";

const TENANT_ID_PATTERN = /^[a-zA-Z0-9-]+$/;
const store = new AsyncLocalStorage<TenantContext>();

function validateTenantId(tenantId: string): void {
    if (!tenantId || !TENANT_ID_PATTERN.test(tenantId)) {
        throw new InvalidTenantError(tenantId);
    }
}

export class TenantContext implements ITenantContext {
    readonly tenantId: TenantId;

    constructor(tenantId: TenantId) {
        validateTenantId(tenantId);
        this.tenantId = tenantId;
    }

    /** Returns the current tenant context, or a default context if none is active. */
    static current(): TenantContext {
        return store.getStore() ?? new TenantContext("default");
    }
}

/**
 * Run `fn` scoped to the given tenant.
 * Throws TenantContextError if already inside a tenant scope (no re-entrant switching).
 */
export async function withTenant<T>(
    tenantId: TenantId,
    fn: () => Promise<T>
): Promise<T> {
    validateTenantId(tenantId);

    if (store.getStore()) {
        throw new TenantContextError(
            `Cannot nest tenant contexts. Already in tenant "${store.getStore()!.tenantId}".`
        );
    }

    const ctx = new TenantContext(tenantId);
    return store.run(ctx, fn);
}
