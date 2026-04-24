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
export declare class PublicAccessRequestEntity {
    private props;
    constructor(props: PublicAccessRequestProps);
    static create(params: {
        name: string;
        email: string;
    }): PublicAccessRequestEntity;
    toJSON(): PublicAccessRequestProps;
    get id(): string;
    get name(): string;
    get email(): string;
    get timestamp(): string;
    get status(): "PENDING" | "PROCESSED";
}
//# sourceMappingURL=public-access-request.d.ts.map