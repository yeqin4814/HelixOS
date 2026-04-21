import { auth } from "../lib/auth";
import Database from "better-sqlite3";

process.env.BETTER_AUTH_BASE_URL = "http://localhost:3000";

const db = new Database("auth.db");

async function main() {
    console.log("Seeding users...");

    // Create Admin User
    try {
        const adminRes = await auth.api.signUpEmail({
            body: {
                email: "admin@helix.os",
                password: "password123",
                name: "Admin User",
            }
        });

        if (adminRes?.user) {
            console.log("Admin user created, updating role...");
            db.prepare("UPDATE user SET role = ? WHERE email = ?").run("admin", "admin@helix.os");
            console.log("Admin role assigned.");
        }
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        console.log("Admin user creation failed/exists:", errorMessage);
        // Force update role anyway in case it exists but has wrong role
        db.prepare("UPDATE user SET role = ? WHERE email = ?").run("admin", "admin@helix.os");
        console.log("Ensured admin role.");
    }

    // Create Business User
    try {
        const businessRes = await auth.api.signUpEmail({
            body: {
                email: "user@helix.os",
                password: "password123",
                name: "Business User",
            }
        });

        if (businessRes?.user) {
            console.log("Business user created, updating role...");
            db.prepare("UPDATE user SET role = ? WHERE email = ?").run("user", "user@helix.os");
            console.log("Business user role assigned (user).");
        }
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Unknown error";
        console.log("Business user creation failed/exists:", errorMessage);
        db.prepare("UPDATE user SET role = ? WHERE email = ?").run("user", "user@helix.os");
        console.log("Ensured business user role.");
    }
}

main();
