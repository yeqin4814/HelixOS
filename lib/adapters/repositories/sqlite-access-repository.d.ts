import { IAccessRepository } from "../../domain/ports/access-repository";
import { AccessRequestEntity } from "../../domain/entities/access-request";
export declare class SQLiteAccessRepository implements IAccessRepository {
    save(request: AccessRequestEntity): Promise<void>;
    update(request: AccessRequestEntity): Promise<void>;
    findById(id: string): Promise<AccessRequestEntity | null>;
    findAll(): Promise<any[]>;
}
//# sourceMappingURL=sqlite-access-repository.d.ts.map