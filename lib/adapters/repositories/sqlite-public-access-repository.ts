import { IPublicAccessRepository } from "../../domain/ports/public-access-repository";
import { PublicAccessRequestEntity } from "../../domain/entities/public-access-request";
import { db } from "@/lib/db";

export class SQLitePublicAccessRepository implements IPublicAccessRepository {
    async save(request: PublicAccessRequestEntity): Promise<void> {
        const props = request.toJSON();
        await db.execute(`
            INSERT INTO public_access_requests (id, name, email, timestamp, status)
            VALUES (?, ?, ?, ?, ?)
        `, [
            props.id,
            props.name,
            props.email,
            props.timestamp,
            props.status
        ]);
    }

    async findAll(): Promise<PublicAccessRequestEntity[]> {
        const rows = await db.query("SELECT * FROM public_access_requests ORDER BY timestamp DESC");
        return rows.map((row: any) => new PublicAccessRequestEntity({
            id: row.id,
            name: row.name,
            email: row.email,
            timestamp: row.timestamp,
            status: row.status as any
        }));
    }

    async findById(id: string): Promise<PublicAccessRequestEntity | null> {
        const rows = await db.query("SELECT * FROM public_access_requests WHERE id = ?", [id]);
        if (rows.length === 0) return null;
        const row = rows[0] as any;
        return new PublicAccessRequestEntity({
            id: row.id,
            name: row.name,
            email: row.email,
            timestamp: row.timestamp,
            status: row.status as any
        });
    }
}
