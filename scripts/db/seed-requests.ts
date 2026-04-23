import { db } from "../../lib/db";

async function seed() {
    console.log("Seeding access requests...");

    // Clear existing
    await db.execute("DELETE FROM access_requests");

    const requests = [
        {
            id: 'req-1',
            asset_id: 'ds-claims-2024',
            asset_name: 'Commercial Claims Dataset',
            requester: 'Alice Steward',
            status: 'PENDING',
            justification: 'Analysis of Q1 commercial performance.',
            reasoning: JSON.stringify(["Minimal sensitivity", "Compliant domain"]),
            timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
            risk_score: 25
        },
        {
            id: 'req-2',
            asset_id: 'ds-phi-oncology',
            asset_name: 'Oncology Patient Registry',
            requester: 'Bob Miller',
            status: 'ESCALATED',
            justification: 'Urgent cohort identification for study.',
            reasoning: JSON.stringify(["High PHI potential", "Cross-border data flow"]),
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
            issue_id: 'INC-ES-402',
            risk_score: 85
        },
        {
            id: 'req-3',
            asset_id: 'ds-inventory-global',
            asset_name: 'Global Inventory Log',
            requester: 'Charlie Brown',
            status: 'APPROVED',
            justification: 'Quarterly audit.',
            reasoning: JSON.stringify(["Routine request", "Standard approval"]),
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
            risk_score: 10
        }
    ];

    for (const req of requests) {
        await db.execute(
            `INSERT INTO access_requests (id, asset_id, asset_name, requester, status, justification, reasoning, timestamp, issue_id, risk_score)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.id, req.asset_id, req.asset_name, req.requester, req.status, req.justification, req.reasoning, req.timestamp, req.issue_id || null, req.risk_score]
        );
    }

    console.log("Seeding complete.");
}

seed().catch(console.error);
