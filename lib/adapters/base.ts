/**
 * Base types for Enterprise Data Connectors
 */

export interface ConnectorTestResult {
    success: boolean;
    message: string;
    version?: string;
    details?: Record<string, any>;
}

export interface CatalogItem {
    id: string;
    name: string;
    type: 'database' | 'schema' | 'table' | 'column' | 'asset';
    metadata?: Record<string, any>;
}

export interface QueryExecutionResult {
    columns: string[];
    rows: any[];
    rowCount: number;
    executionTime: number;
}

/**
 * Common interface for all enterprise data connectors (LSP / ISP)
 */
export interface IDataConnector<TCreds = any> {
    testConnection(creds: TCreds): Promise<ConnectorTestResult>;
    // Optional methods that different connectors might implement
    listItems?(creds: TCreds, parentId?: string): Promise<CatalogItem[]>;
    search?(creds: TCreds, query: string): Promise<CatalogItem[]>;
    execute?(creds: TCreds, sql: string): Promise<QueryExecutionResult>;
}
