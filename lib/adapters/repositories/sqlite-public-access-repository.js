import { PublicAccessRequestEntity } from "../../domain/entities/public-access-request";
import { db } from "@/lib/db";
export class SQLitePublicAccessRepository {
    async save(request) {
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
    async findAll() {
        const rows = await db.query("SELECT * FROM public_access_requests ORDER BY timestamp DESC");
        return rows.map((row) => new PublicAccessRequestEntity({
            id: row.id,
            name: row.name,
            email: row.email,
            timestamp: row.timestamp,
            status: row.status
        }));
    }
    async findById(id) {
        const rows = await db.query("SELECT * FROM public_access_requests WHERE id = ?", [id]);
        if (rows.length === 0)
            return null;
        const row = rows[0];
        return new PublicAccessRequestEntity({
            id: row.id,
            name: row.name,
            email: row.email,
            timestamp: row.timestamp,
            status: row.status
        });
    }
}
//# sourceMappingURL=sqlite-public-access-repository.js.map