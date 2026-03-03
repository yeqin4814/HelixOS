/**
 * Snowflake Data Adapter — Full Connector
 *
 * Provides connection management, schema browsing, and query execution
 * for the Helix OS Snowflake Data Connector.
 */

import snowflake from 'snowflake-sdk';

// =============================================================================
// Types
// =============================================================================

export interface SnowflakeCredentials {
    account: string;
    username: string;
    password: string;
    warehouse?: string;
    database?: string;
    schema?: string;
    role?: string;
}

export interface ConnectionTestResult {
    success: boolean;
    message: string;
    version?: string;
    region?: string;
    warehouse?: string;
    currentDatabase?: string;
    currentRole?: string;
}

export interface SnowflakeDatabase {
    name: string;
    createdOn: string;
    owner: string;
}

export interface SnowflakeSchema {
    name: string;
    database: string;
    owner: string;
}

export interface SnowflakeTable {
    name: string;
    database: string;
    schema: string;
    kind: 'TABLE' | 'VIEW';
    rows: number;
    bytes: number;
    owner: string;
}

export interface SnowflakeColumn {
    name: string;
    type: string;
    nullable: boolean;
    defaultValue: string | null;
    comment: string | null;
}

export interface QueryResult {
    columns: string[];
    rows: Record<string, unknown>[];
    rowCount: number;
    executionTime: number;
    truncated: boolean;
}

// =============================================================================
// Adapter
// =============================================================================

export const snowflakeAdapter = {
    /**
     * Establish a connection to Snowflake
     */
    connect: async (creds: SnowflakeCredentials): Promise<snowflake.Connection> => {
        const connection = snowflake.createConnection({
            account: creds.account,
            username: creds.username,
            password: creds.password,
            warehouse: creds.warehouse,
            database: creds.database,
            schema: creds.schema,
            role: creds.role,
        });
        return new Promise((resolve, reject) => {
            connection.connect((err, conn) => err ? reject(err) : resolve(conn));
        });
    },

    /**
     * Test connection and return environment metadata
     */
    testConnection: async (creds: SnowflakeCredentials): Promise<ConnectionTestResult> => {
        try {
            const connection = snowflake.createConnection({
                account: creds.account,
                username: creds.username,
                password: creds.password,
                warehouse: creds.warehouse,
                database: creds.database,
                role: creds.role,
            });

            return new Promise((resolve) => {
                connection.connect((err) => {
                    if (err) {
                        resolve({ success: false, message: err.message });
                        return;
                    }
                    // Query for environment metadata
                    connection.execute({
                        sqlText: 'SELECT CURRENT_VERSION() as VERSION, CURRENT_REGION() as REGION, CURRENT_WAREHOUSE() as WH, CURRENT_DATABASE() as DB, CURRENT_ROLE() as ROLE',
                        complete: (queryErr, _stmt, rows) => {
                            connection.destroy((destroyErr) => { if (destroyErr) console.error(destroyErr); });
                            if (queryErr || !rows || rows.length === 0) {
                                resolve({ success: true, message: 'Connected successfully to Snowflake' });
                                return;
                            }
                            const row = rows[0] as Record<string, string>;
                            resolve({
                                success: true,
                                message: 'Connected successfully to Snowflake',
                                version: row.VERSION,
                                region: row.REGION,
                                warehouse: row.WH,
                                currentDatabase: row.DB,
                                currentRole: row.ROLE,
                            });
                        }
                    });
                });
            });
        } catch (e) {
            return { success: false, message: e instanceof Error ? e.message : 'Snowflake connection failed' };
        }
    },

    /**
     * List all databases accessible to the connected user
     */
    listDatabases: async (conn: snowflake.Connection): Promise<SnowflakeDatabase[]> => {
        return new Promise((resolve, reject) => {
            conn.execute({
                sqlText: 'SHOW DATABASES',
                complete: (err, _stmt, rows) => {
                    if (err) return reject(err);
                    const databases: SnowflakeDatabase[] = (rows || []).map((r: any) => ({
                        name: r.name,
                        createdOn: r.created_on,
                        owner: r.owner || '',
                    }));
                    resolve(databases);
                }
            });
        });
    },

    /**
     * List all schemas in a given database
     */
    listSchemas: async (conn: snowflake.Connection, database: string): Promise<SnowflakeSchema[]> => {
        return new Promise((resolve, reject) => {
            conn.execute({
                sqlText: `SHOW SCHEMAS IN DATABASE "${database}"`,
                complete: (err, _stmt, rows) => {
                    if (err) return reject(err);
                    const schemas: SnowflakeSchema[] = (rows || []).map((r: any) => ({
                        name: r.name,
                        database,
                        owner: r.owner || '',
                    }));
                    resolve(schemas);
                }
            });
        });
    },

    /**
     * List tables and views in a given schema
     */
    listTables: async (conn: snowflake.Connection, database: string, schema: string): Promise<SnowflakeTable[]> => {
        return new Promise((resolve, reject) => {
            conn.execute({
                sqlText: `SHOW TABLES IN "${database}"."${schema}"`,
                complete: (err, _stmt, rows) => {
                    if (err) return reject(err);
                    const tables: SnowflakeTable[] = (rows || []).map((r: any) => ({
                        name: r.name,
                        database,
                        schema,
                        kind: r.kind === 'VIEW' ? 'VIEW' : 'TABLE',
                        rows: parseInt(r.rows || '0', 10),
                        bytes: parseInt(r.bytes || '0', 10),
                        owner: r.owner || '',
                    }));
                    resolve(tables);
                }
            });
        });
    },

    /**
     * Describe columns for a specific table
     */
    describeTable: async (conn: snowflake.Connection, database: string, schema: string, table: string): Promise<SnowflakeColumn[]> => {
        return new Promise((resolve, reject) => {
            conn.execute({
                sqlText: `DESCRIBE TABLE "${database}"."${schema}"."${table}"`,
                complete: (err, _stmt, rows) => {
                    if (err) return reject(err);
                    const columns: SnowflakeColumn[] = (rows || []).map((r: any) => ({
                        name: r.name,
                        type: r.type,
                        nullable: r.null === 'Y',
                        defaultValue: r.default || null,
                        comment: r.comment || null,
                    }));
                    resolve(columns);
                }
            });
        });
    },

    /**
     * Execute an arbitrary SQL query with row limiting
     */
    executeQuery: async (conn: snowflake.Connection, sql: string, maxRows: number = 100): Promise<QueryResult> => {
        const startTime = Date.now();
        const limitedSql = sql.trim().replace(/;\s*$/, '');
        const hasLimit = /\bLIMIT\s+\d+/i.test(limitedSql);
        const finalSql = hasLimit ? limitedSql : `${limitedSql} LIMIT ${maxRows}`;

        return new Promise((resolve, reject) => {
            conn.execute({
                sqlText: finalSql,
                complete: (err, stmt, rows) => {
                    if (err) return reject(err);
                    const resultRows = (rows || []) as Record<string, unknown>[];
                    const columns = resultRows.length > 0 ? Object.keys(resultRows[0]) : [];
                    resolve({
                        columns,
                        rows: resultRows,
                        rowCount: resultRows.length,
                        executionTime: Date.now() - startTime,
                        truncated: !hasLimit && resultRows.length >= maxRows,
                    });
                }
            });
        });
    },
};
