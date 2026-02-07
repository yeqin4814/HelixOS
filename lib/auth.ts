import { betterAuth } from "better-auth";
import Database from "better-sqlite3";
import { admin } from "better-auth/plugins";

const db = new Database("auth.db");

export const auth = betterAuth({
    database: new Database("auth.db"),
    emailAndPassword: {
        enabled: true
    },
    plugins: [
        admin()
    ]
});
