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
export class AccessRequestEntity {
    private props: AccessRequestProps;

    constructor(props: AccessRequestProps) {
        this.props = props;
    }

    public static create(params: {
        assetId: string;
        assetName: string;
        requesterName: string;
        planOfUse: string;
        userRole: string;
    }): AccessRequestEntity {
        const id = `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        return new AccessRequestEntity({
            id,
            ...params,
            status: "PENDING",
            reasoning: [],
            timestamp: new Date().toISOString(),
            riskScore: 0,
            issueId: null,
            approvedDuration: null,
        });
    }

    public applyDecision(decision: {
        status: AccessStatus;
        reasoning: string[];
        riskScore: number;
        approvedDuration?: string;
        issueId?: string;
    }) {
        this.props.status = decision.status;
        this.props.reasoning = decision.reasoning;
        this.props.riskScore = decision.riskScore;
        this.props.approvedDuration = decision.approvedDuration || null;

        if (decision.status === "REJECTED" || decision.status === "ESCALATED") {
            this.props.issueId = decision.issueId || this.props.issueId || `INC-${Math.floor(Math.random() * 10000)}`;
        } else {
            this.props.issueId = null;
        }
    }

    public toJSON(): AccessRequestProps {
        return { ...this.props };
    }

    get id() { return this.props.id; }
    get status() { return this.props.status; }
    get assetId() { return this.props.assetId; }
    get planOfUse() { return this.props.planOfUse; }
    get userRole() { return this.props.userRole; }
}
