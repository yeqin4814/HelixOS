import { betterAuth } from "better-auth";
import { createClient, type Client } from "@libsql/client";
import { admin } from "better-auth/plugins";
import { libsqlAdapter } from "./libsql-adapter";

// Initialize the database client based on environment
const getDbClient = (): Client => {
    const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
    const hasTurso = !!(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);

    if (isProd && hasTurso) {
        return createClient({
            url: process.env.TURSO_DATABASE_URL!,
            authToken: process.env.TURSO_AUTH_TOKEN!,
        });
    }

    // Local fallback
    const dbPath = process.env.AUTH_DB_PATH || "auth.db";
    return createClient({
        url: dbPath.startsWith("file:") ? dbPath : `file:${dbPath}`,
    });
};

const dbClient = getDbClient();

export const auth = betterAuth({
    database: libsqlAdapter(dbClient),
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET || (
        process.env.NEXT_PUBLIC_DEMO_MODE === "true" 
            ? "demo-environment-fallback-secret-123456789" 
            : "development-only-secret-do-not-use-in-production"
    ),
    emailAndPassword: {
        enabled: true
    },
    plugins: [
        admin()
    ]
});
