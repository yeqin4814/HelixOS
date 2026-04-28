import { createAdapterFactory, type CleanedWhere, type CustomAdapter } from "@better-auth/core/db/adapter";
import type { Client, Value } from "@libsql/client";

/**
 * A custom Better-Auth adapter for LibSQL / Turso.
 * This avoids native binary dependencies like better-sqlite3, 
 * making it compatible with serverless environments like Vercel.
 */
export const libsqlAdapter = (db: Client) => {
    return createAdapterFactory({
        config: {
            adapterId: "libsql",
            supportsJSON: false,
            supportsDates: false,
            supportsBooleans: false,
        },
        adapter: ({ getModelName }) => {
            const getWhere = (where: CleanedWhere[]) => {
                if (!where || where.length === 0) return { sql: "", values: [] };
                const sql: string[] = [];
                const values: any[] = [];
                for (const w of where) {
                    const field = w.field;
                    const op = w.operator;
                    let val = w.value;

                    // Handle different operators
                    if (op === "eq") sql.push(`"${field}" = ?`);
                    else if (op === "ne") sql.push(`"${field}" != ?`);
                    else if (op === "lt") sql.push(`"${field}" < ?`);
                    else if (op === "lte") sql.push(`"${field}" <= ?`);
                    else if (op === "gt") sql.push(`"${field}" > ?`);
                    else if (op === "gte") sql.push(`"${field}" >= ?`);
                    else if (op === "contains") {
                        sql.push(`"${field}" LIKE ?`);
                        val = `%${val}%`;
                    } else if (op === "starts_with") {
                        sql.push(`"${field}" LIKE ?`);
                        val = `${val}%`;
                    } else if (op === "ends_with") {
                        sql.push(`"${field}" LIKE ?`);
                        val = `%${val}`;
                    } else if (op === "in") {
                        if (Array.isArray(val)) {
                            const placeholders = val.map(() => "?").join(", ");
                            sql.push(`"${field}" IN (${placeholders})`);
                            values.push(...val);
                            continue;
                        }
                    }
                    values.push(val);
                }
                return { sql: `WHERE ${sql.join(" AND ")}`, values };
            };

            const adapter: CustomAdapter = {
                create: async ({ model, data }) => {
                    const table = getModelName(model);
                    const keys = Object.keys(data as Record<string, any>);
                    const placeholders = keys.map(() => "?").join(", ");
                    const sql = `INSERT INTO "${table}" (${keys.map(k => `"${k}"`).join(", ")}) VALUES (${placeholders})`;
                    await db.execute({ sql, args: Object.values(data as Record<string, any>) as Value[] });
                    return data as any;
                },
                findOne: async ({ model, where }) => {
                    const table = getModelName(model);
                    const { sql: whereSql, values } = getWhere(where);
                    const sql = `SELECT * FROM "${table}" ${whereSql} LIMIT 1`;
                    const res = await db.execute({ sql, args: values as Value[] });
                    if (res.rows.length === 0) return null;
                    return res.rows[0] as any;
                },
                findMany: async ({ model, where, limit, offset, sortBy }) => {
                    const table = getModelName(model);
                    const { sql: whereSql, values } = getWhere(where || []);
                    let sql = `SELECT * FROM "${table}" ${whereSql}`;
                    if (sortBy) {
                        sql += ` ORDER BY "${sortBy.field}" ${sortBy.direction.toUpperCase()}`;
                    }
                    if (limit !== undefined && limit !== -1) sql += ` LIMIT ${limit}`;
                    if (offset !== undefined) sql += ` OFFSET ${offset}`;
                    const res = await db.execute({ sql, args: values as Value[] });
                    return res.rows as any[];
                },
                update: async ({ model, where, update }) => {
                    const table = getModelName(model);
                    const { sql: whereSql, values: whereValues } = getWhere(where);
                    const keys = Object.keys(update as Record<string, any>);
                    const setSql = keys.map(k => `"${k}" = ?`).join(", ");
                    const sql = `UPDATE "${table}" SET ${setSql} ${whereSql}`;
                    await db.execute({ sql, args: [...Object.values(update as Record<string, any>), ...whereValues] as Value[] });
                    
                    // Return the updated row
                    const selectSql = `SELECT * FROM "${table}" ${whereSql} LIMIT 1`;
                    const res = await db.execute({ sql: selectSql, args: whereValues as Value[] });
                    return (res.rows[0] as any) || null;
                },
                updateMany: async ({ model, where, update }) => {
                    const table = getModelName(model);
                    const { sql: whereSql, values: whereValues } = getWhere(where);
                    const keys = Object.keys(update as Record<string, any>);
                    const setSql = keys.map(k => `"${k}" = ?`).join(", ");
                    const sql = `UPDATE "${table}" SET ${setSql} ${whereSql}`;
                    const res = await db.execute({ sql, args: [...Object.values(update as Record<string, any>), ...whereValues] as Value[] });
                    return Number(res.rowsAffected);
                },
                delete: async ({ model, where }) => {
                    const table = getModelName(model);
                    const { sql: whereSql, values } = getWhere(where);
                    const sql = `DELETE FROM "${table}" ${whereSql}`;
                    await db.execute({ sql, args: values as Value[] });
                },
                deleteMany: async ({ model, where }) => {
                    const table = getModelName(model);
                    const { sql: whereSql, values } = getWhere(where);
                    const sql = `DELETE FROM "${table}" ${whereSql}`;
                    const res = await db.execute({ sql, args: values as Value[] });
                    return Number(res.rowsAffected);
                },
                count: async ({ model, where }) => {
                    const table = getModelName(model);
                    const { sql: whereSql, values } = getWhere(where || []);
                    const sql = `SELECT COUNT(*) as count FROM "${table}" ${whereSql}`;
                    const res = await db.execute({ sql, args: values as Value[] });
                    return Number(res.rows[0].count);
                }
            };
            return adapter;
        }
    });
};
