import { z } from "zod";

const isProduction = process.env.NODE_ENV === "production" || !!process.env.VERCEL;

const envSchema = z.object({
    BETTER_AUTH_SECRET: z.string({ required_error: "BETTER_AUTH_SECRET is required" }).min(1, "BETTER_AUTH_SECRET is required"),
    TURSO_DATABASE_URL: isProduction
        ? z.string({ required_error: "TURSO_DATABASE_URL is required in production" }).min(1, "TURSO_DATABASE_URL is required in production")
        : z.string().optional(),
    TURSO_AUTH_TOKEN: isProduction
        ? z.string({ required_error: "TURSO_AUTH_TOKEN is required in production" }).min(1, "TURSO_AUTH_TOKEN is required in production")
        : z.string().optional(),
    OPENAI_API_KEY: z.string().optional(),
    NEXUS_BASE_URL: z.string().optional(),
    DOCLING_API_URL: z.string().optional(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    const formatted = result.error.issues
        .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
        .join("\n");
    throw new Error(`Environment validation failed:\n${formatted}`);
}

export const env = result.data;
