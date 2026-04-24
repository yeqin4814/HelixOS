"use server";
import { SQLitePublicAccessRepository } from "../adapters/repositories/sqlite-public-access-repository";
import { PublicAccessRequestEntity } from "../domain/entities/public-access-request";
import { revalidatePath } from "next/cache";
const BLOCKED_DOMAINS = [
    "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
    "icloud.com", "aol.com", "mail.com", "protonmail.com",
    "zoho.com", "yandex.com"
];
const FAKE_NAME_PATTERNS = [
    /^test$/i,
    /^asdf$/i,
    /^[0-9]+$/,
    /^(.)\1{3,}$/, // 4+ repeating characters like "aaaa"
];
function isValidWorkEmail(email) {
    var _a;
    const domain = (_a = email.split("@")[1]) === null || _a === void 0 ? void 0 : _a.toLowerCase();
    if (!domain)
        return false;
    return !BLOCKED_DOMAINS.includes(domain);
}
function isFakeName(name) {
    return FAKE_NAME_PATTERNS.some(pattern => pattern.test(name.trim()));
}
export async function submitPublicAccessRequestAction(formData) {
    console.log("[SERVER ACTION] Received public access request:", formData.email);
    // 1. Validation
    if (!formData.name || formData.name.length < 2) {
        return { success: false, error: "Please enter your full name." };
    }
    if (!formData.email || !formData.email.includes("@")) {
        return { success: false, error: "Please enter a valid email address." };
    }
    if (!isValidWorkEmail(formData.email)) {
        return { success: false, error: "Please use your professional work email address. Public domains like Gmail/Yahoo are not accepted." };
    }
    if (isFakeName(formData.name)) {
        return { success: false, error: "Please enter a valid name." };
    }
    try {
        const repository = new SQLitePublicAccessRepository();
        const entity = PublicAccessRequestEntity.create({
            name: formData.name,
            email: formData.email
        });
        await repository.save(entity);
        // 2. Notification (Simulated Email Dispatch)
        console.log(`[NOTIFICATION] Sending access request details to qin.ye@zs.com...`);
        console.log(`
            New System Access Request:
            --------------------------
            Name: ${entity.name}
            Email: ${entity.email}
            Request ID: ${entity.id}
            Time: ${entity.timestamp}
            --------------------------
        `);
        // Placeholder for real email provider (e.g. Resend)
        // await resend.emails.send({ ... });
        revalidatePath('/');
        return { success: true };
    }
    catch (error) {
        console.error("[SERVER ACTION] Failed to save public access request:", error);
        return { success: false, error: "An unexpected error occurred. Please try again later." };
    }
}
//# sourceMappingURL=public-access-actions.js.map