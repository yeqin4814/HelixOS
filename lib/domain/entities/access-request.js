/**
 * AccessRequestEntity
 *
 * Domain Entity for handling data access request business logic.
 * Decoupled from any database or infrastructure concerns.
 */
export class AccessRequestEntity {
    constructor(props) {
        this.props = props;
    }
    static create(params) {
        const id = `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        return new AccessRequestEntity(Object.assign(Object.assign({ id }, params), { status: "PENDING", reasoning: [], timestamp: new Date().toISOString(), riskScore: 0, issueId: null, approvedDuration: null }));
    }
    applyDecision(decision) {
        this.props.status = decision.status;
        this.props.reasoning = decision.reasoning;
        this.props.riskScore = decision.riskScore;
        this.props.approvedDuration = decision.approvedDuration || null;
        if (decision.status === "REJECTED" || decision.status === "ESCALATED") {
            this.props.issueId = decision.issueId || this.props.issueId || `INC-${Math.floor(Math.random() * 10000)}`;
        }
        else {
            this.props.issueId = null;
        }
    }
    toJSON() {
        return Object.assign({}, this.props);
    }
    get id() { return this.props.id; }
    get status() { return this.props.status; }
    get assetId() { return this.props.assetId; }
    get planOfUse() { return this.props.planOfUse; }
    get userRole() { return this.props.userRole; }
}
//# sourceMappingURL=access-request.js.map