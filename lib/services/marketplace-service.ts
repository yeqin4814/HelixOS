import { logger } from '../agents/voltagent-config';
import { MarketplaceAsset } from "@/lib/types/marketplace"
import { IAssetRepository, MockAssetRepository } from "@/lib/repositories/asset-repository"

export class MarketplaceService {
    constructor(private repository: IAssetRepository = new MockAssetRepository()) {}

    async searchAssets(query: string): Promise<MarketplaceAsset[]> {
        logger.info(`[MARKETPLACE SERVICE] Searching for: ${query}`);
        const lowerQuery = query.toLowerCase();
        
        return this.repository.findAssets(a => 
            a.title.toLowerCase().includes(lowerQuery) || 
            a.type.toLowerCase().includes(lowerQuery) ||
            a.description.toLowerCase().includes(lowerQuery)
        );
    }

    async getAssetById(id: string): Promise<MarketplaceAsset | undefined> {
        return this.repository.getAssetById(id);
    }
}

export const marketplaceService = new MarketplaceService();
