import { createClient } from "@libsql/client";
import { logger } from "@/packages/core/agents/src/voltagent-config";
export class MarketplaceService {
    constructor() {
        this.client = createClient({
            url: process.env.TURSO_DATABASE_URL,
            authToken: process.env.TURSO_AUTH_TOKEN,
        });
    }
    /**
     * Search for raw data assets across the enterprise catalog.
     */
    async searchAssets(query) {
        logger.info(`[MARKETPLACE SERVICE] Searching assets: ${query}`);
        const lowerQuery = `%${query.toLowerCase()}%`;
        const result = await this.client.execute("SELECT * FROM marketplace_assets WHERE title LIKE ? OR description LIKE ? OR type LIKE ?", [lowerQuery, lowerQuery, lowerQuery]);
        return result.rows.map(row => ({
            id: String(row.id),
            title: String(row.title),
            vendor: String(row.vendor),
            type: String(row.type),
            description: String(row.description),
            price: Number(row.price),
            status: String(row.status),
            qualityScore: Number(row.quality_score)
        }));
    }
    /**
     * Fetch all published data products for the management dashboard.
     */
    async listDataProducts() {
        const result = await this.client.execute("SELECT * FROM data_products ORDER BY created_at DESC");
        return result.rows.map(row => ({
            id: String(row.id),
            title: String(row.title),
            domain: String(row.domain),
            description: String(row.description),
            tier: String(row.tier),
            useCases: JSON.parse(String(row.use_cases || '[]')),
            sourceCount: Number(row.source_count),
            certified: Boolean(row.certified),
            accessStatus: String(row.access_status),
            lastUpdated: String(row.last_updated)
        }));
    }
    /**
     * Create a synthesized data product from discovered assets.
     */
    async createDataProduct(data) {
        const id = `DP-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        const product = {
            id,
            title: data.title || 'New Data Product',
            domain: data.domain || 'Unclassified',
            description: data.description || '',
            tier: data.tier || 'Silver',
            useCases: data.useCases || [],
            sourceCount: data.sourceCount || 0,
            certified: data.certified || false,
            accessStatus: 'Draft',
            lastUpdated: new Date().toISOString().split('T')[0]
        };
        await this.client.execute(`INSERT INTO data_products (id, title, domain, description, tier, use_cases, source_count, certified, access_status, last_updated) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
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
        logger.info(`[MARKETPLACE SERVICE] Persistence Success: ${product.title} (${product.id})`);
        return product;
    }
    async getDataQualityReport(id) {
        // High-fidelity stub - In production, this pulls from DQ sensors
        return {
            score: 0.96,
            metrics: [
                { name: 'Completeness', status: 'Pass', value: '99.1%' },
                { name: 'Accuracy', status: 'Pass', value: '95.4%' },
                { name: 'Policy Compliance', status: 'Warning', value: 'GDPR Trace Needed' }
            ],
            summary: "Product meets Silver tier standards; awaiting final PII audit."
        };
    }
    async getDataProductLineage(id) {
        return {
            id: id,
            label: 'Oncology Patient Registry',
            type: 'Product',
            children: [
                { id: 'DS-001', label: 'EHR Gold v3', type: 'Source' },
                { id: 'DS-003', label: 'Genomics Biobank V1', type: 'Source' }
            ]
        };
    }
}
export const marketplaceService = new MarketplaceService();
//# sourceMappingURL=marketplace-service.js.map