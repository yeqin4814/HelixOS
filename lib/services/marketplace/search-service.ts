import { AssetDetails, DataTier } from "@/lib/domain/asset-types";
import { Domain } from "@/lib/domain/marketplace/domain";
// @ts-ignore
import curatedDatasets from "../../../scripts/db/seed/seed-marketplace-catalogue.json";
import { MOCK_MODELS } from "@/lib/data/mock-models";

export async function searchEnterpriseCatalog(query: string): Promise<AssetDetails[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=table_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error(`UPSTREAM_API_UNAVAILABLE: ${response.status}`);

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
    console.warn('Enterprise search API unavailable, falling back to local registry:', error);
    // Fallback: search across curated datasets
    return (curatedDatasets as any[])
      .filter(d => 
        d.name.toLowerCase().includes(query.toLowerCase()) || 
        d.description.toLowerCase().includes(query.toLowerCase())
      )
      .map(d => ({
        id: d.id,
        title: d.name,
        domain: new Domain(d.domain).toString(),
        type: d.category,
        description: d.description,
        trustScore: d.trustScore,
        freshness: d.lastUpdated,
        owner: d.vendor,
        tier: d.tier as DataTier,
        status: "Active",
        source: d.vendor,
        offering: "Local Search Fallback",
        size: "N/A",
        rows: "N/A",
        contract: { id: "LOC-" + d.id.substring(0, 4), type: "Local", renewal: "N/A" },
        stakeholders: { owner: d.vendor, steward: "Helix Agent", tech: "Helix Agent" },
        columns: d.schema || []
      }));
  }
}

export async function searchAIModels(query: string): Promise<any[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=mlmodel_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error(`UPSTREAM_API_UNAVAILABLE: ${response.status}`);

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
    console.warn('AI model search API unavailable, falling back to local registry:', error);
    
    // Fallback: search across MOCK_MODELS
    return MOCK_MODELS
      .filter(m => 
        m.name.toLowerCase().includes(query.toLowerCase()) || 
        m.purpose?.toLowerCase().includes(query.toLowerCase())
      )
      .map(m => ({
        id: m.id,
        name: m.name,
        description: m.purpose,
        purpose: m.purpose,
        status: m.status,
        riskLevel: m.riskLevel,
        tier: "Platinum",
        domain: "AI Research",
        owner: m.team?.internal?.[0] || "AI Hub",
        lastUpdated: new Date().toISOString()
      }));
  }
}

export async function searchDataProducts(query: string): Promise<any[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=data_product_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error(`UPSTREAM_API_UNAVAILABLE: ${response.status}`);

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
    console.warn('Data product search API unavailable, falling back to local registry:', error);
    
    // Fallback: search across curated datasets for "Product" category
    return (curatedDatasets as any[])
      .filter(d => 
        (d.category === "Product" || d.category === "Data Product") &&
        (d.name.toLowerCase().includes(query.toLowerCase()) || 
         d.description.toLowerCase().includes(query.toLowerCase()))
      )
      .map(d => ({
        id: d.id,
        title: d.name,
        type: "Data Product",
        domain: new Domain(d.domain).toString(),
        description: d.description,
        owner: d.vendor,
        status: "Active"
      }));
  }
}
