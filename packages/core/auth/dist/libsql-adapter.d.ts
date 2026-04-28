import type { Client } from "@libsql/client";
/**
 * A custom Better-Auth adapter for LibSQL / Turso.
 * This avoids native binary dependencies like better-sqlite3,
 * making it compatible with serverless environments like Vercel.
 */
export declare const libsqlAdapter: (db: Client) => import("@better-auth/core/db/adapter").AdapterFactory;
//# sourceMappingURL=libsql-adapter.d.ts.map