export interface PublicAccessRequestProps {
    id: string;
    name: string;
    email: string;
    timestamp: string;
    status: "PENDING" | "PROCESSED";
}

/**
 * PublicAccessRequestEntity
 * 
 * Domain Entity for handling system access requests from external visitors.
 */
export class PublicAccessRequestEntity {
    private props: PublicAccessRequestProps;

    constructor(props: PublicAccessRequestProps) {
        this.props = props;
    }

    public static create(params: {
        name: string;
        email: string;
    }): PublicAccessRequestEntity {
        const id = `SYSREQ-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        return new PublicAccessRequestEntity({
            id,
            ...params,
            status: "PENDING",
            timestamp: new Date().toISOString(),
        });
    }

    public toJSON(): PublicAccessRequestProps {
        return { ...this.props };
    }

    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get email() { return this.props.email; }
    get timestamp() { return this.props.timestamp; }
    get status() { return this.props.status; }
}
