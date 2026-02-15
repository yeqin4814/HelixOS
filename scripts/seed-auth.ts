import { auth } from "../lib/auth";

async function main() {
    console.log("Seeding admin user...");

    try {
        const user = await auth.api.signUpEmail({
            body: {
                email: "admin@helix.os",
                password: "HelixOS2026",
                name: "Admin User",
            }
        });
        console.log("✅ Admin user created:", user);
    } catch (e) {
        console.error("❌ Failed to create admin user (it might already exist):", e);
    }
}

main().catch(console.error);
