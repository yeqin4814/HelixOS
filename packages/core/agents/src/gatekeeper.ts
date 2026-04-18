export interface AccessRequest {
    userId: string;
    role: string;
    assetId: string;
    sensitivity: 'Low' | 'Medium' | 'High' | 'Critical';
}

export async function assessAccessRisk(request: AccessRequest) {
    let riskScore = 0;

    // Severity mapping
    const sensitivityWeight = { 'Low': 10, 'Medium': 30, 'High': 60, 'Critical': 90 };
    riskScore += sensitivityWeight[request.sensitivity];

    // Role mapping
    if (request.role === 'admin') riskScore -= 20;
    if (request.role === 'analyst') riskScore += 10;
    if (request.role === 'external_contractor') riskScore += 40;

    riskScore = Math.max(0, Math.min(100, riskScore));

    let decision = 'APPROVE';
    if (riskScore > 70) decision = 'REJECT';
    else if (riskScore > 40) decision = 'MANUAL_REVIEW';

    return {
        riskScore,
        decision,
        rationale: `Determined risk score of ${riskScore} based on sensitivity (${request.sensitivity}) and requester role (${request.role}).`
    };
}
