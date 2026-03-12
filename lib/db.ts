import { IDatabase } from "./db/types";
import { LocalDB } from "./db/local";
import { RemoteDB } from "./db/remote";
import { MockDB } from "./db/mock";

/**
 * Database Factory & Entry Point
 * Decoupled into modular implementations (SRP) and abstraction interfaces (DIP).
 */

function createDatabase(): IDatabase {
    // 1. Connection via environment variables (Turso)
    if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
        return new RemoteDB();
    }

    // 2. Production safety fallback
    if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
        if (!process.env.TURSO_DATABASE_URL) {
            console.warn("WARNING: TURSO_DATABASE_URL not set. Using MockDB for build/runtime safety.");
            return new MockDB();
        }
        return new RemoteDB();
    }

    // 3. Local Development (SQLite)
    return new LocalDB();
}

export const db: IDatabase = createDatabase();
export * from "./db/types";
