import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { createClient } from "@libsql/client";

async function setupMarketplace() {
    console.log('🚀 Setting up Marketplace Database in Turso...');
    
    if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
        console.error('❌ TURSO credentials missing in .env.local');
        return;
    }

    const client = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
    });

    try {
        // Table: Raw Data Assets (Reflecting Alation/Informatica metadata)
        await client.execute(`
            CREATE TABLE IF NOT EXISTS marketplace_assets (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                vendor TEXT,
                type TEXT,
                description TEXT,
                price REAL,
                status TEXT,
                quality_score REAL DEFAULT 0.0,
                technical_metadata JSON,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Table: Published Data Products (Managed Persona centerpiece)
        await client.execute(`
            CREATE TABLE IF NOT EXISTS data_products (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                domain TEXT,
                description TEXT,
                tier TEXT,
                use_cases JSON,
                source_count INTEGER,
                certified BOOLEAN,
                access_status TEXT,
                lineage JSON,
                last_updated DATE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Inject Initial Seed Data
        console.log('🌱 Seeding initial assets...');
        await client.execute({
            sql: "INSERT OR IGNORE INTO marketplace_assets (id, title, vendor, type, description, price, status, quality_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            args: ['DS-001', 'Oncology EHR Gold v3', 'Flatiron Health', 'EHR', 'Curated oncology records with genomic linkages.', 50000, 'Available', 0.98]
        });
        await client.execute({
            sql: "INSERT OR IGNORE INTO marketplace_assets (id, title, vendor, type, description, price, status, quality_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            args: ['DS-002', 'Claims Analysis - Global', 'IQVIA', 'Claims', 'De-identified longitudinal claims for oncology patients.', 25000, 'Licensed', 0.92]
        });
        await client.execute({
            sql: "INSERT OR IGNORE INTO marketplace_assets (id, title, vendor, type, description, price, status, quality_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            args: ['DS-003', 'Genomics Biobank V1', '23andMe', 'Genomic', 'Genotyped cohorts with patient-reported outcomes.', 75000, 'Available', 0.88]
        });

        console.log('✅ Marketplace DB setup complete!');
    } catch (error) {
        console.error('❌ Setup failed:', error);
    }
}

setupMarketplace();
