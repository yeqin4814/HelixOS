import type { TenantId } from "./types";

export interface FilteredQuery {
    sql: string;
    args: unknown[];
}

const WHERE_PATTERN = /\bwhere\b/i;

export class TenantFilter {
    /**
     * Adds tenant_id scoping to a SQL query.
     * - If no WHERE clause exists, appends `WHERE tenant_id = ?`
     * - If WHERE exists, appends `AND tenant_id = ?`
     */
    static apply(
        sql: string,
        tenantId: TenantId,
        existingArgs: unknown[] = []
    ): FilteredQuery {
        const hasWhere = WHERE_PATTERN.test(sql);
        const clause = hasWhere
            ? " AND tenant_id = ?"
            : " WHERE tenant_id = ?";

        return {
            sql: sql + clause,
            args: [...existingArgs, tenantId],
        };
    }
}
