import { MarketplaceAsset } from "@/lib/types/marketplace"

export interface IAssetRepository {
    getAssets(): Promise<MarketplaceAsset[]>
    getAssetById(id: string): Promise<MarketplaceAsset | undefined>
    findAssets(predicate: (asset: MarketplaceAsset) => boolean): Promise<MarketplaceAsset[]>
}

export class MockAssetRepository implements IAssetRepository {
    private assets: MarketplaceAsset[] = [
        {
            id: 'DS-001',
            title: 'Oncology EHR Gold v3',
            vendor: 'Flatiron Health',
            type: 'EHR',
            description: 'Curated oncology records with genomic linkages.',
            price: 50000,
            status: 'Available'
        },
        {
            id: 'DS-002',
            title: 'Claims Analysis - Global',
            vendor: 'IQVIA',
            type: 'Claims',
            description: 'De-identified longitudinal claims for oncology patients.',
            price: 25000,
            status: 'Licensed'
        },
        {
            id: 'DS-003',
            title: 'Genomics Biobank V1',
            vendor: '23andMe',
            type: 'Genomic',
            description: 'Genotyped cohorts with patient-reported outcomes.',
            price: 75000,
            status: 'Available'
        }
    ]

    async getAssets(): Promise<MarketplaceAsset[]> {
        return this.assets
    }

    async getAssetById(id: string): Promise<MarketplaceAsset | undefined> {
        return this.assets.find(a => a.id === id)
    }

    async findAssets(predicate: (asset: MarketplaceAsset) => boolean): Promise<MarketplaceAsset[]> {
        return this.assets.filter(predicate)
    }
}
