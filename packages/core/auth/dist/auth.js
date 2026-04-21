import { betterAuth } from "better-auth";
import { createClient } from "@libsql/client";
import { admin } from "better-auth/plugins";
// Database configuration for Better Auth
const getAuthDatabase = () => {
    const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
    const hasTurso = !!(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
    // Only use Remote Turso DB if fully configured
    if (isProd && hasTurso) {
        try {
            const client = createClient({
                url: process.env.TURSO_DATABASE_URL,
                authToken: process.env.TURSO_AUTH_TOKEN,
            });
            return {
                provider: "libsql",
                connection: client
            };
        }
        catch (e) {
            console.error("[AUTH] Failed to initialize Turso client:", e);
        }
    }
    // Fallback to better-sqlite3 (ONLY if NOT in Vercel/Prod without Turso)
    try {
        const isVercel = !!process.env.VERCEL;
        if (isVercel && !hasTurso) {
            console.warn("[AUTH] Vercel detected without Turso. Using Mock SQLite adapter to prevent crash.");
            return { provider: "sqlite", connection: { execute: async () => ({ rows: [] }) } };
        }
        const Database = eval('require')("better-sqlite3");
        const db = new Database("auth.db");
        db.pragma("journal_mode = WAL");
        return db;
    }
    catch (e) {
        console.error("[AUTH] Database initialization failed:", e);
        return { provider: "sqlite", connection: { execute: async () => ({ rows: [] }) } };
    }
};
export const auth = betterAuth({
    database: getAuthDatabase(),
    baseURL: process.env.BETTER_AUTH_URL,
    secret: (() => {
        const secret = process.env.BETTER_AUTH_SECRET;
        if (!secret)
            throw new Error("BETTER_AUTH_SECRET environment variable is required");
        return secret;
    })(),
    emailAndPassword: {
        enabled: true
    },
    plugins: [
        admin()
    ]
});
//# sourceMappingURL=auth.js.map