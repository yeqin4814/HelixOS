import { MarketplaceAsset, DataProduct } from "./entities";

/**
 * IMarketplaceRepository
 * 
 * Hexagonal Port: Contract for marketplace persistence and discovery.
 */
export interface IMarketplaceRepository {
    /**
     * Searches for assets based on title, description, or type.
     */
    searchAssets(query: string): Promise<MarketplaceAsset[]>;

    /**
     * Lists all published data products.
     */
    listDataProducts(): Promise<DataProduct[]>;

    /**
     * Persists a new or updated data product.
     */
    saveDataProduct(product: DataProduct): Promise<DataProduct>;

    /**
     * Retrieves a specific data product by ID.
     */
    getDataProductById(id: string): Promise<DataProduct | null>;
}
