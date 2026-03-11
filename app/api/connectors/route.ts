import { NextResponse } from 'next/server';

/**
 * Connectors Discovery API
 * Returns available data connectors and their configuration requirements
 */
export async function GET() {
    const connectors = [
        {
            id: 'snowflake',
            name: 'Snowflake',
            type: 'Warehouse',
            status: 'Active',
            configFields: ['account', 'username', 'password', 'warehouse', 'role'],
            capabilities: ['Schema Browse', 'SQL Execution', 'Lineage Scraping']
        },
        {
            id: 'databricks',
            name: 'Databricks',
            type: 'Warehouse / Lakehouse',
            status: 'Active',
            configFields: ['host', 'path', 'token', 'catalog'],
            capabilities: ['Unity Catalog Browse', 'SQL Execution']
        },
        {
            id: 'collibra',
            name: 'Collibra',
            type: 'Data Catalog',
            status: 'Active',
            configFields: ['baseUrl', 'apiKey'],
            capabilities: ['Metadata Sync', 'Asset Discovery', 'Glossary Search']
        },
        {
            id: 'dq-unified',
            name: 'Unified Data Quality',
            type: 'Governance',
            status: 'Active',
            configFields: ['system', 'apiToken'],
            capabilities: ['Freshness Checks', 'Null Checks', 'Volume Anomalies']
        },
        {
            id: 'athena',
            name: 'OHDSI Athena',
            type: 'Medical Ontology',
            status: 'Active',
            configFields: ['baseUrl'],
            capabilities: ['Concept Search', 'OMOP Mapping', 'Hierarchy Traversal']
        }
    ];

    return NextResponse.json({
        success: true,
        data: connectors
    });
}
