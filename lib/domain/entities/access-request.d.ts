export type AccessStatus = "PENDING" | "APPROVED" | "REJECTED" | "ESCALATED";
export interface AccessRequestProps {
    id: string;
    assetId: string;
    assetName: string;
    requesterName: string;
    planOfUse: string;
    status: AccessStatus;
    reasoning: string[];
    timestamp: string;
    riskScore: number;
    issueId?: string | null;
    approvedDuration?: string | null;
    userRole: string;
}
/**
 * AccessRequestEntity
 *
 * Domain Entity for handling data access request business logic.
 * Decoupled from any database or infrastructure concerns.
 */
export declare class AccessRequestEntity {
    private props;
    constructor(props: AccessRequestProps);
    static create(params: {
        assetId: string;
        assetName: string;
        requesterName: string;
        planOfUse: string;
        userRole: string;
    }): AccessRequestEntity;
    applyDecision(decision: {
        status: AccessStatus;
        reasoning: string[];
        riskScore: number;
        approvedDuration?: string;
        issueId?: string;
    }): void;
    toJSON(): AccessRequestProps;
    get id(): string;
    get status(): AccessStatus;
    get assetId(): string;
    get planOfUse(): string;
    get userRole(): string;
}
//# sourceMappingURL=access-request.d.ts.map