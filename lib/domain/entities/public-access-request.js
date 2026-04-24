/**
 * PublicAccessRequestEntity
 *
 * Domain Entity for handling system access requests from external visitors.
 */
export class PublicAccessRequestEntity {
    constructor(props) {
        this.props = props;
    }
    static create(params) {
        const id = `SYSREQ-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        return new PublicAccessRequestEntity(Object.assign(Object.assign({ id }, params), { status: "PENDING", timestamp: new Date().toISOString() }));
    }
    toJSON() {
        return Object.assign({}, this.props);
    }
    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get email() { return this.props.email; }
    get timestamp() { return this.props.timestamp; }
    get status() { return this.props.status; }
}
//# sourceMappingURL=public-access-request.js.map