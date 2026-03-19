import { BaseAsset, AssetDetails, DataTier } from "../domain/asset-types";

export async function fetchMarketplaceAssets(): Promise<AssetDetails[]> {
  try {
    const response = await fetch('/api/marketplace/metadata');
    if (!response.ok) throw new Error('Failed to fetch from OpenMetadata Proxy');

    const data = await response.json();
    const hits = data.hits?.hits || [];

    return hits.map((hit: any) => {
      const source = hit._source;
      return {
        id: source.id,
        title: source.displayName || source.name,
        domain: "Clinical", // Simplified mapping
        type: "Dataset",
        description: source.description || "",
        trustScore: 95, 
        freshness: "Daily",
        owner: source.owner?.displayName || source.owner?.name || "Unassigned",
        tier: "Gold" as DataTier,
        status: "Active",
        source: "OpenMetadata / HelixMarketplace",
        offering: "Enterprise Dataset",
        size: "N/A",
        rows: "N/A",
        contract: {
          id: "OM-" + source.id.substring(0, 8),
          type: "Internal",
          renewal: "N/A"
        },
        stakeholders: {
          owner: source.owner?.displayName || "Data Steward",
          steward: "System Admin",
          tech: "Helix Engineering"
        },
        columns: source.columns?.map((c: any) => ({
          name: c.name,
          type: c.dataType,
          description: c.description
        })) || []
      };
    });
  } catch (error: any) {
    console.error('Error fetching marketplace assets:', error);
    return [];
  }
}

import { DataProduct } from "../types/marketplace";

export async function fetchMarketplaceProducts(): Promise<DataProduct[]> {
  try {
    const response = await fetch('/api/marketplace/metadata?path=dataProducts');
    if (!response.ok) throw new Error('Failed to fetch Products from OpenMetadata Proxy');

    const data = await response.json();
    const items = data.data || [];

    return items.map((item: any): DataProduct => {
      return {
        id: item.id,
        title: item.displayName || item.name,
        domain: item.domains?.[0]?.name || item.domain || "Other",
        description: item.description || "",
        tier: "Gold", 
        useCases: ["Exploration", "Analysis"],
        sourceCount: item.assets?.length || 0,
        certified: true,
        accessStatus: "None"
      };
    });
  } catch (error) {
    console.error('Error fetching marketplace products:', error);
    return [];
  }
}

export async function fetchAssetDetails(id: string): Promise<AssetDetails | null> {
  try {
    // 1. Fetch Technical Metadata from OpenMetadata Proxy
    const response = await fetch(`/api/marketplace/metadata?path=tables/${id}?fields=domain,owner,tags,columns`);
    if (!response.ok) throw new Error('Failed to fetch asset details from OpenMetadata');

    const source = await response.json();
    const fqn = source.fullyQualifiedName;

    // 2. Fetch Operational Metadata from Helix OS DB (Hybrid Model)
    const vendorResponse = await fetch(`/api/marketplace/vendor?assetFqn=${fqn}`);
    const vendorData = await vendorResponse.json();

    return {
      id: source.id,
      title: source.displayName || source.name,
      domain: source.domain?.displayName || "Clinical",
      type: "Dataset",
      description: source.description || "",
      trustScore: 95,
      freshness: "Daily",
      owner: source.owner?.displayName || source.owner?.name || "Unassigned",
      tier: "Gold" as DataTier,
      status: "Active",
      source: vendorData.found ? vendorData.vendor.name : "Internal",
      offering: "Enterprise Dataset",
      size: "N/A",
      rows: "N/A",
      contract: {
        id: "OM-" + source.id.substring(0, 8),
        type: vendorData.found ? vendorData.license.type : "Internal",
        renewal: vendorData.found ? vendorData.license.renewalDate : "Ongoing"
      },
      stakeholders: {
        owner: source.owner?.displayName || "Data Steward",
        steward: "System Admin",
        tech: "Helix Engineering"
      },
      columns: source.columns?.map((c: any) => ({
        name: c.name,
        type: c.dataType,
        description: c.description
      })) || [],
      vendorInfo: vendorData.found ? vendorData.vendor : undefined,
      licenseInfo: vendorData.found ? vendorData.license : undefined
    };
  } catch (error: any) {
    console.error(`Error fetching details for asset ${id}:`, error);
    return null;
  }
}
