import { marketplaceService } from '../../services/marketplace-service';
import { z } from 'zod';

export const marketplaceTools = [
    {
        name: 'search_assets',
        description: 'Search for raw data assets (EHR, Claims, Genomic) in the marketplace catalog.',
        parameters: z.object({
            query: z.string().describe('The search query for data assets.')
        }),
        execute: async ({ query }: { query: string }) => {
            return await marketplaceService.searchAssets(query);
        }
    },
    {
        name: 'list_data_products',
        description: 'List all published agentic data products.',
        parameters: z.object({}),
        execute: async () => {
            return await marketplaceService.listDataProducts();
        }
    },
    {
        name: 'create_data_product',
        description: 'Create a new agentic data product by packaging raw assets.',
        parameters: z.object({
            title: z.string(),
            domain: z.string(),
            description: z.string(),
            tier: z.enum(['Gold', 'Silver', 'Bronze', 'Platinum']),
            useCases: z.array(z.string()),
            sourceCount: z.number().optional()
        }),
        execute: async (args: any) => {
            return await marketplaceService.createDataProduct(args);
        }
    },
    {
        name: 'get_data_quality_report',
        description: 'Get a detailed data quality report for a specific asset or product.',
        parameters: z.object({
            id: z.string().describe('Asset or Product ID')
        }),
        execute: async ({ id }: { id: string }) => {
            return await marketplaceService.getDataQualityReport(id);
        }
    },
    {
        name: 'get_lineage',
        description: 'Get the provenance/lineage graph for a data product.',
        parameters: z.object({
            id: z.string().describe('Product ID')
        }),
        execute: async ({ id }: { id: string }) => {
            return await marketplaceService.getDataProductLineage(id);
        }
    }
];
