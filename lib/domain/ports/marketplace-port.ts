/**
 * Marketplace Port (Hexagonal Architecture)
 *
 * Defines the contract for marketplace operations, including catalog discovery,
 * asset retrieval, and subscription handling.
 */

export interface MarketplaceAsset {
  id: string;
  name: string;
  type: 'Dataset' | 'Model' | 'Expert' | 'Workflow';
  description: string;
  vendor: string;
  tags: string[];
  pricing?: {
    model: 'Subscription' | 'Usage' | 'Free';
    rate: string;
  };
  complianceStatus: 'Verified' | 'Pending' | 'Flagged';
}

export interface IMarketplacePort {
  /**
   * Searches the marketplace for assets matching the query.
   */
  searchAssets(query: string): Promise<MarketplaceAsset[]>;

  /**
   * Retrieves full details for a specific asset.
   */
  getAssetById(id: string): Promise<MarketplaceAsset | null>;

  /**
   * Lists all available data products.
   */
  listDataProducts(): Promise<MarketplaceAsset[]>;
}
