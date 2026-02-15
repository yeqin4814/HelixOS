import { betterAuth } from "better-auth";
import { createClient } from "@libsql/client";
import { admin } from "better-auth/plugins";

// Database configuration for Better Auth
const getAuthDatabase = () => {
    // Only use Remote Turso DB for validation in Production
    if (process.env.NODE_ENV === "production" && process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
        const client = createClient({
            url: process.env.TURSO_DATABASE_URL,
            authToken: process.env.TURSO_AUTH_TOKEN,
        });
        return {
            provider: "libsql",
            connection: client
        }
    }

    // In local dev, we use better-sqlite3 with a local file for stability.
    // We import it dynamically here to be safe across environments.
    const Database = eval('require')("better-sqlite3");
    return new Database("auth.db");
}

export const auth = betterAuth({
    database: getAuthDatabase(),
    baseURL: process.env.BETTER_AUTH_URL,
    emailAndPassword: {
        enabled: true
    },
    plugins: [
        admin()
    ]
});
