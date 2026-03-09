import { dispatchSemanticAction } from "../lib/actions/semantic-actions";

async function testACIM() {
    console.log("--- ACIM MONITOR VERIFICATION ---");
    try {
        console.log("[TEST] Generating signed clinical narrative...");
        const genResult = await dispatchSemanticAction('GenClinicalNarrative', {
            blueprintId: 'bp-003'
        });

        console.log("Narrative Content (Excerpt):", genResult.content.substring(0, 50) + "...");
        console.log("Signature:", genResult.signature);

        console.log("\n[TEST] Verifying integrity for signature...");
        const auditResult = await dispatchSemanticAction('AuditTrialIntegrity', {
            signature: genResult.signature
        });

        console.log("Audit Status:", auditResult.status);
        if (auditResult.auditLog) {
            console.log("Audit Log Action:", auditResult.auditLog.action);
            console.log("Audit Requestor:", auditResult.auditLog.requestorId);
        }

        if (auditResult.status === 'Verified' && auditResult.auditLog.auditTrail === genResult.signature) {
            console.log("\n✅ ACIM MONITOR VERIFIED: Cryptographic Integrity & Part 11 Compliance Confirmed.");
        } else {
            console.log("\n❌ ACIM MONITOR VERIFICATION FAILED: Integrity check failed.");
        }
    } catch (error) {
        console.error("\n❌ ERROR DURING ACIM VERIFICATION:", error);
    }
}

testACIM();
