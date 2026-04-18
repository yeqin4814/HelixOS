import { IDatabase } from "./types";
import { LocalDB } from "./local";
import { RemoteDB } from "./remote";

/**
 * Database Factory & Entry Point
 * Decoupled into modular implementations (SRP) and abstraction interfaces (DIP).
 */

export function createDatabase(): IDatabase {
    // 1. Connection via environment variables (Turso)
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
export * from "./types";
