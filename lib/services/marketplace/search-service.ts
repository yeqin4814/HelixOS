import { AssetDetails, DataTier } from "@/lib/domain/asset-types";
import { Domain } from "@/lib/domain/marketplace/domain";

export async function searchEnterpriseCatalog(query: string): Promise<AssetDetails[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=table_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error('Search failed');

    const data = await response.json();
    const hits = data.hits?.hits || [];

    return hits.map((hit: any): AssetDetails => {
      const source = hit._source;
      return {
        id: source.id,
        title: source.displayName || source.name,
        domain: new Domain(source.domain?.displayName || "Unassigned").toString(),
        type: "Dataset",
        description: source.description || "",
        trustScore: source.dataQuality?.score || 95,
        freshness: "Daily",
        owner: source.owner?.displayName || source.owner?.name || "Unassigned",
        tier: "Gold" as DataTier,
        status: "Active",
        source: "Enterprise Catalog",
        offering: "Discovered Asset",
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
  } catch (error) {
    console.error('Enterprise search error:', error);
    return [];
  }
}

export async function searchAIModels(query: string): Promise<any[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=mlmodel_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error('Search failed');

    const data = await response.json();
    const hits = data.hits?.hits || [];

    return hits.map((hit: any) => {
      const source = hit._source;
      return {
        id: source.id,
        name: source.displayName || source.name,
        description: source.description || "",
        purpose: source.description || "Enterprise AI Service",
        status: source.status || "Production",
        riskLevel: "Low",
        tier: "Gold",
        domain: source.domain?.displayName || "Unassigned",
        owner: source.owner?.displayName || "AI Team",
        lastUpdated: source.updatedAt || new Date().toISOString()
      };
    });
  } catch (error) {
    console.error('AI model search error:', error);
    return [];
  }
}

export async function searchDataProducts(query: string): Promise<any[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=data_product_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error('Search failed');

    const data = await response.json();
    const hits = data.hits?.hits || [];

    return hits.map((hit: any) => {
      const source = hit._source;
      return {
        id: source.id,
        title: source.displayName || source.name,
        type: "Data Product",
        domain: new Domain(source.domain?.displayName || "Unassigned").toString(),
        description: source.description || "",
        owner: source.owner?.displayName || source.owner?.name || "Unassigned",
        status: "Active"
      };
    });
  } catch (error) {
    console.error('Data product search error:', error);
    return [];
  }
}
