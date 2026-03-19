import { z } from 'zod';
import { logger } from '../agents/voltagent-config';

export interface MarketplaceAsset {
    id: string;
    title: string;
    vendor: string;
    type: 'EHR' | 'Claims' | 'Genomic' | 'Social' | 'Other';
    description: string;
    price: number;
    status: 'Available' | 'Licensed' | 'Pending';
}

export class MarketplaceService {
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
    ];

    async searchAssets(query: string): Promise<MarketplaceAsset[]> {
        logger.info(`[MARKETPLACE SERVICE] Searching for: ${query}`);
        const lowerQuery = query.toLowerCase();
        return this.assets.filter(a => 
            a.title.toLowerCase().includes(lowerQuery) || 
            a.type.toLowerCase().includes(lowerQuery) ||
            a.description.toLowerCase().includes(lowerQuery)
        );
    }

    async getAssetById(id: string): Promise<MarketplaceAsset | undefined> {
        return this.assets.find(a => a.id === id);
    }
}

export const marketplaceService = new MarketplaceService();
