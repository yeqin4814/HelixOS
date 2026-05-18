import { db } from "@/lib/db";
import { SqlMarketplaceRepository } from "@helix/core-db";
import { 
    MarketplaceAsset, 
    DataProduct, 
    DataQualityReport, 
    LineageNode 
} from "@helix/core-domain";

/**
 * Marketplace Service
 * 
 * Orchestrates marketplace operations using the Clean Architecture repository pattern.
 */
export class MarketplaceService {
    private repo: SqlMarketplaceRepository;

    constructor() {
        this.repo = new SqlMarketplaceRepository(db);
    }

    /**
     * Search for raw data assets across the enterprise catalog.
     */
    async searchAssets(query: string): Promise<MarketplaceAsset[]> {
        console.log(`[MARKETPLACE SERVICE] Searching assets: ${query}`);
        return this.repo.searchAssets(query);
    }

    /**
     * Fetch all published data products for the management dashboard.
     */
    async listDataProducts(): Promise<DataProduct[]> {
        return this.repo.listDataProducts();
    }

    /**
     * Create a synthesized data product from discovered assets.
     */
    async createDataProduct(data: Partial<DataProduct>): Promise<DataProduct> {
        const id = `DP-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        const product: DataProduct = {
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

        const saved = await this.repo.saveDataProduct(product);
        console.log(`[MARKETPLACE SERVICE] Persistence Success: ${saved.title} (${saved.id})`);
        return saved;
    }

    async getDataQualityReport(id: string): Promise<DataQualityReport> {
        void id;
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

    async getDataProductLineage(id: string): Promise<LineageNode> {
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
