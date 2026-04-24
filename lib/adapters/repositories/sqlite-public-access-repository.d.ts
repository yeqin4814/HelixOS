import { IPublicAccessRepository } from "../../domain/ports/public-access-repository";
import { PublicAccessRequestEntity } from "../../domain/entities/public-access-request";
export declare class SQLitePublicAccessRepository implements IPublicAccessRepository {
    save(request: PublicAccessRequestEntity): Promise<void>;
    findAll(): Promise<PublicAccessRequestEntity[]>;
    findById(id: string): Promise<PublicAccessRequestEntity | null>;
}
//# sourceMappingURL=sqlite-public-access-repository.d.ts.map