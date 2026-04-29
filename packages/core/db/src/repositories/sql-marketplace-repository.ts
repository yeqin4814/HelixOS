import { IDatabase } from "../types";
import { IMarketplaceRepository, MarketplaceAsset, DataProduct } from "@helix/core-domain";

/**
 * SQL Marketplace Repository Implementation
 * 
 * Concrete adapter for marketplace persistence using Turso/SQLite.
 */
export class SqlMarketplaceRepository implements IMarketplaceRepository {
    constructor(private db: IDatabase) {}

    async searchAssets(query: string): Promise<MarketplaceAsset[]> {
        const lowerQuery = `%${query.toLowerCase()}%`;
        
        const rows = await this.db.query(`
            SELECT * FROM marketplace_assets 
            WHERE title LIKE ? OR description LIKE ? OR type LIKE ?
        `, [lowerQuery, lowerQuery, lowerQuery]);

        return rows.map(row => ({
            id: String(row.id),
            title: String(row.title),
            vendor: String(row.vendor),
            type: String(row.type) as MarketplaceAsset['type'],
            description: String(row.description),
            price: Number(row.price),
            status: String(row.status) as MarketplaceAsset['status'],
            qualityScore: Number(row.quality_score)
        }));
    }

    async listDataProducts(): Promise<DataProduct[]> {
        const rows = await this.db.query("SELECT * FROM data_products ORDER BY last_updated DESC");
        
        return rows.map(row => ({
            id: String(row.id),
            title: String(row.title),
            domain: String(row.domain),
            description: String(row.description),
            tier: String(row.tier) as DataProduct['tier'],
            useCases: JSON.parse(String(row.use_cases || '[]')),
            sourceCount: Number(row.source_count),
            certified: Boolean(row.certified),
            accessStatus: String(row.access_status) as DataProduct['accessStatus'],
            lastUpdated: String(row.last_updated)
        }));
    }

    async saveDataProduct(product: DataProduct): Promise<DataProduct> {
        await this.db.execute(`
            INSERT INTO data_products (
                id, title, domain, description, tier, use_cases, 
                source_count, certified, access_status, last_updated
            ) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                domain = excluded.domain,
                description = excluded.description,
                tier = excluded.tier,
                use_cases = excluded.use_cases,
                source_count = excluded.source_count,
                certified = excluded.certified,
                access_status = excluded.access_status,
                last_updated = excluded.last_updated
        `, [
            product.id,
            product.title,
            product.domain,
            product.description,
            product.tier,
            JSON.stringify(product.useCases),
            product.sourceCount,
            product.certified ? 1 : 0,
            product.accessStatus,
            product.lastUpdated || null
        ]);

        return product;
    }

    async getDataProductById(id: string): Promise<DataProduct | null> {
        const rows = await this.db.query("SELECT * FROM data_products WHERE id = ?", [id]);
        if (rows.length === 0) return null;
        
        const row = rows[0];
        return {
            id: String(row.id),
            title: String(row.title),
            domain: String(row.domain),
            description: String(row.description),
            tier: String(row.tier) as DataProduct['tier'],
            useCases: JSON.parse(String(row.use_cases || '[]')),
            sourceCount: Number(row.source_count),
            certified: Boolean(row.certified),
            accessStatus: String(row.access_status) as DataProduct['accessStatus'],
            lastUpdated: String(row.last_updated)
        };
    }
}
