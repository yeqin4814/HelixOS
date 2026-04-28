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

export const db: IDatabase = createDatabase();

// Trigger bootstrap immediately (async) in server environment
if (typeof window === "undefined") {
    ensureFullSchema(db).then(async () => {
        if (process.env.DB_AUTO_BOOTSTRAP === "true") {
            const check = await db.query("SELECT COUNT(*) as count FROM entity_definitions");
            if ((check[0] as any).count === 0) {
                console.log("[DB] Auto-bootstrap triggered for Blackwell/Local environment...");
                // Note: We avoid importing seed-all directly to keep factory lightweight
                // In a real Blackwell node, this would be handled by the deployment script
            }
        }
    }).catch(err => {
        console.error("[DB] Failed to bootstrap schema:", err);
    });
}

export * from "./types";
