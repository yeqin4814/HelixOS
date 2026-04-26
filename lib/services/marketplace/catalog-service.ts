import curatedDatasets from "../../../scripts/db/seed/seed-marketplace-catalogue.json";
import { AssetDetails, DataTier } from "@/lib/domain/asset-types";
import { Domain } from "@/lib/domain/marketplace/domain";

interface CuratedDataset {
  id: string;
  name: string;
  domain: string;
  category: string;
  description: string;
  trustScore: number;
  lastUpdated: string;
  vendor: string;
  tier: string;
  schema?: { name: string; type: string; description?: string }[];
  features?: string[];
}

interface OMHit {
  _source: {
    id: string;
    name: string;
    displayName?: string;
    description?: string;
    domain?: { displayName?: string };
    owner?: { name?: string; displayName?: string };
    columns?: { name: string; dataType: string; description?: string }[];
    tags?: { name: string }[];
    size?: string;
    rows?: string;
  };
}

const MARKETPLACE_ASSET_QUERY =
  "/api/marketplace/metadata?index=table_search_index&path=search/query?q=fullyQualifiedName%3AHelixMarketplace.*&size=100";

export async function fetchMarketplaceAssets(): Promise<AssetDetails[]> {
  console.time("MARKETPLACE_ASSETS_FETCH");
  try {
    const response = await fetch(MARKETPLACE_ASSET_QUERY);
    let omAssets: AssetDetails[] = [];
    
    if (response.ok) {
      const data = await response.json();
      const hits = (data.hits?.hits || []) as OMHit[];

      omAssets = hits.map((hit) => {
        const source = hit._source;
        return {
          id: source.id,
          title: source.displayName || source.name,
          domain: new Domain(source.domain?.displayName || "Clinical").toString(),
          type: "Dataset",
          description: source.description || "",
          trustScore: 95, 
          freshness: "Daily",
          owner: source.owner?.displayName || source.owner?.name || "Unassigned",
          tier: "Gold" as DataTier,
          status: "Active",
          source: "OpenMetadata / HelixMarketplace",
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
          columns: source.columns?.map((c) => ({
            name: c.name,
            type: c.dataType,
            description: c.description || ""
          })) || [],
          standards: source.tags?.map((t) => t.name) || [],
          offering: "Enterprise Dataset",
          size: source.size || "N/A",
          rows: source.rows || "N/A"
        };
      });
    }

    const curatedAssets: AssetDetails[] = (curatedDatasets as CuratedDataset[]).map(d => ({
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
      offering: "Premium Research Data",
      size: "N/A",
      rows: "N/A",
      contract: {
        id: "CON-" + d.id.substring(0, 8),
        type: "Commercial",
        renewal: d.lastUpdated
      },
      stakeholders: {
        owner: d.vendor,
        steward: "Helix Research Team",
        tech: "Marketplace Agent"
      },
      columns: (d.schema || []).map(s => ({ ...s, description: s.description || "" })),
      standards: d.features || []
    }));

    const existingIds = new Set(omAssets.map(a => a.id));
    const uniqueCurated = curatedAssets.filter(a => !existingIds.has(a.id));

    return [...uniqueCurated, ...omAssets];
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error('Error fetching marketplace assets:', message);
    return (curatedDatasets as CuratedDataset[]).map(d => ({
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
      offering: "Premium Research Data",
      size: "N/A",
      rows: "N/A",
      contract: {
        id: "CON-" + d.id.substring(0, 8),
        type: "Commercial",
        renewal: d.lastUpdated
      },
      stakeholders: {
        owner: d.vendor,
        steward: "Helix Research Team",
        tech: "Marketplace Agent"
      },
      columns: (d.schema || []).map(s => ({ ...s, description: s.description || "" })),
      standards: d.features || []
    }));
  } finally {
    console.timeEnd("MARKETPLACE_ASSETS_FETCH");
  }
}

export async function fetchAssetDetails(id: string): Promise<AssetDetails | null> {
  const curated = (curatedDatasets as CuratedDataset[]).find(d => d.id === id);
  if (curated) {
    return {
      id: curated.id,
      title: curated.name,
      domain: new Domain(curated.domain).toString(),
      type: curated.category,
      description: curated.description,
      trustScore: curated.trustScore,
      freshness: curated.lastUpdated,
      owner: curated.vendor,
      tier: curated.tier as DataTier,
      status: "Active",
      source: curated.vendor,
      offering: "Premium Research Data",
      size: "N/A",
      rows: "N/A",
      contract: {
        id: "CON-" + curated.id.substring(0, 8),
        type: "Commercial",
        renewal: curated.lastUpdated
      },
      stakeholders: {
        owner: curated.vendor,
        steward: "Helix Research Team",
        tech: "Marketplace Agent"
      },
      columns: (curated.schema || []).map(s => ({ ...s, description: s.description || "" })),
      standards: curated.features || [],
      vendorInfo: { name: curated.vendor, contact: "N/A", sla: "99.9%", fqn: curated.id }
    };
  }

  try {
    const response = await fetch(`/api/marketplace/metadata?path=tables/${id}?fields=owner,domain,dataQuality,columns`);
    if (!response.ok) return null;

    const source = await response.json();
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
      source: "Internal Catalog",
      offering: "Enterprise Dataset",
      size: "N/A",
      rows: "N/A",
      contract: {
        id: "OM-" + source.id.substring(0, 8),
        type: "Internal",
        renewal: "Ongoing"
      },
      stakeholders: {
        owner: source.owner?.displayName || "Data Steward",
        steward: "System Admin",
        tech: "Helix Engineering"
      },
      columns: source.columns?.map((c: { name: string; dataType: string; description?: string }) => ({
        name: c.name,
        type: c.dataType,
        description: c.description || ""
      })) || []
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`[METADATA_CRITICAL] Error fetching details for asset ${id}:`, message);
    return null;
  }
}
