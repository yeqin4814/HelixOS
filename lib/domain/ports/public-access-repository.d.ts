import { PublicAccessRequestEntity } from "../entities/public-access-request";
export interface IPublicAccessRepository {
    save(request: PublicAccessRequestEntity): Promise<void>;
    findAll(): Promise<PublicAccessRequestEntity[]>;
    findById(id: string): Promise<PublicAccessRequestEntity | null>;
}
//# sourceMappingURL=public-access-repository.d.ts.map