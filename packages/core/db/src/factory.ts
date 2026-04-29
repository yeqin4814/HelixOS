import { IDatabase } from "./types";
import { LocalDB } from "./local";
import { RemoteDB } from "./remote";
import { ensureFullSchema } from "./bootstrap";

/**
 * Database Factory & Entry Point
 * Decoupled into modular implementations (SRP) and abstraction interfaces (DIP).
 */

export function createDatabase(): IDatabase {
    // 1. Force Local if DB_PATH starts with file:
    if (process.env.DB_PATH?.startsWith("file:")) {
        return new LocalDB();
    }

    // 2. Connection via environment variables (Turso)
    if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
        return new RemoteDB();
    }

    // 2. Production: require Turso — no silent fallback
    if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
        throw new Error(
            "Database not configured for production. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN environment variables."
        );
    }

    // 3. Local Development (SQLite)
    return new LocalDB();
}

let bootstrapPromise: Promise<void> | null = null;

function ensureReady(): Promise<void> {
    if (typeof window !== "undefined") return Promise.resolve();
    if (!bootstrapPromise) {
        console.log("[DB] Initializing database substrate...");
        bootstrapPromise = ensureFullSchema(rawDb).catch(err => {
            console.error("[DB] Critical failure during bootstrap:", err);
            bootstrapPromise = null; // Allow retry on next request
            throw err;
        });
    }
    return bootstrapPromise;
}

/**
 * Proxy implementation to ensure bootstrap is complete before any operation
 */
const dbProxy: IDatabase = {
    async execute(sql, args) {
        await ensureReady();
        return rawDb.execute(sql, args);
    },
    async query(sql, args) {
        await ensureReady();
        return rawDb.query(sql, args);
    },
    async batch(records) {
        await ensureReady();
        return rawDb.batch(records);
    }
};

const rawDb: IDatabase = createDatabase();
export const db = dbProxy;

export * from "./types";
