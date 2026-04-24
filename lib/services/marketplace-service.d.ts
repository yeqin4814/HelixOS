import { MarketplaceAsset, DataProduct } from "@/lib/types/marketplace";
export interface DataQualityReport {
    score: number;
    metrics: {
        name: string;
        status: 'Pass' | 'Fail' | 'Warning';
        value: string;
    }[];
    summary: string;
}
export interface LineageNode {
    id: string;
    label: string;
    type: 'Source' | 'Product' | 'Transformation';
    children?: LineageNode[];
}
export declare class MarketplaceService {
    private client;
    /**
     * Search for raw data assets across the enterprise catalog.
     */
    searchAssets(query: string): Promise<MarketplaceAsset[]>;
    /**
     * Fetch all published data products for the management dashboard.
     */
    listDataProducts(): Promise<DataProduct[]>;
    /**
     * Create a synthesized data product from discovered assets.
     */
    createDataProduct(data: Partial<DataProduct>): Promise<DataProduct>;
    getDataQualityReport(id: string): Promise<DataQualityReport>;
    getDataProductLineage(id: string): Promise<LineageNode>;
}
export declare const marketplaceService: MarketplaceService;
//# sourceMappingURL=marketplace-service.d.ts.map