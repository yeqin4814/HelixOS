import { BaseAsset, AssetDetails, DataTier } from "../domain/asset-types";
// @ts-ignore - Importing JSON directly for speed in this prototype phase
import curatedDatasets from "../../scripts/seed-marketplace-catalogue.json";
import curatedModels from "../../scripts/seed-ai-registry.json";
import { AIModel } from "../../components/domain/model-card";

export async function fetchMarketplaceAssets(): Promise<AssetDetails[]> {
  try {
    const response = await fetch('/api/marketplace/metadata');
    let omAssets: AssetDetails[] = [];
    
    if (response.ok) {
      const data = await response.json();
      const hits = data.hits?.hits || [];

      omAssets = hits.map((hit: any) => {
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
    }

    // EXPANSION: Merge with our Curated Research Catalog
    const curatedAssets: AssetDetails[] = (curatedDatasets as any[]).map(d => ({
      id: d.id,
      title: d.name,
      domain: d.domain,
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
      columns: d.schema || []
    }));

    // Filter out duplicates if any (ID based)
    const existingIds = new Set(omAssets.map(a => a.id));
    const uniqueCurated = curatedAssets.filter(a => !existingIds.has(a.id));

    return [...uniqueCurated, ...omAssets];
  } catch (error: any) {
    console.error('Error fetching marketplace assets:', error);
    // Even if fetch fails, show the curated ones
    return (curatedDatasets as any[]).map(d => ({
      id: d.id,
      title: d.name,
      domain: d.domain,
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
      columns: d.schema || []
    }));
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
  // EXPANSION: Check curated catalog first for local/curated assets
  const curated = (curatedDatasets as any[]).find(d => d.id === id);
  if (curated) {
    return {
      id: curated.id,
      title: curated.name,
      domain: curated.domain,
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
      columns: curated.schema || [],
      vendorInfo: { name: curated.vendor, type: "Data Provider" } as any
    };
  }

  try {
    // 1. Fetch Technical Metadata from OpenMetadata Proxy
    const response = await fetch(`/api/marketplace/metadata?path=tables/${id}?fields=domain,owner,tags,columns`);
    
    // Rescue Path: Handle OM downtime or missing assets
    if (!response.ok) {
      console.warn(`[METADATA_MISSING] Asset ${id} not found in OpenMetadata. Attempting operational-only fallback.`);
      // Return a skeleton object if we have the ID, marking it as 'Discovery Lost'
      return null; 
    }

    const source = await response.json();
    const fqn = source.fullyQualifiedName;

    // 2. Fetch Operational Metadata from Helix OS DB (Hybrid Model)
    // Wrap in try-catch to allow partial hydration (Technical without Operational)
    let vendorData = { found: false, vendor: null, license: null };
    try {
      const vendorResponse = await fetch(`/api/marketplace/vendor?assetFqn=${fqn}`);
      if (vendorResponse.ok) {
        vendorData = await vendorResponse.json();
      }
    } catch (vErr) {
      console.error(`[VENDOR_FETCH_ERROR] Failed to join operational data for ${fqn}:`, vErr);
    }

    return {
      id: source.id,
      title: source.displayName || source.name,
      domain: source.domain?.displayName || "Unassigned",
      type: "Dataset",
      description: source.description || "",
      trustScore: source.dataQuality?.score || 95, // Prioritize OM quality score if available
      freshness: "Daily",
      owner: source.owner?.displayName || source.owner?.name || "Unassigned",
      tier: "Gold" as DataTier,
      status: "Active",
      source: vendorData.found ? (vendorData.vendor as any).name : "Internal Catalog",
      offering: "Enterprise Dataset",
      size: "N/A",
      rows: "N/A",
      contract: {
        id: "OM-" + source.id.substring(0, 8),
        type: vendorData.found ? (vendorData.license as any).type : "Internal",
        renewal: vendorData.found ? (vendorData.license as any).renewalDate : "Ongoing"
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
      vendorInfo: vendorData.found ? (vendorData.vendor as any) : undefined,
      licenseInfo: vendorData.found ? (vendorData.license as any) : undefined
    };
  } catch (error: any) {
    console.error(`[METADATA_CRITICAL] Error fetching details for asset ${id}:`, error);
    return null;
  }
}

export async function fetchAIModels(filter?: { riskLevel?: string, status?: string }): Promise<AIModel[]> {
    try {
        // In a real OpenMetadata integration, we query the 'mlmodel' endpoint
        // e.g., GET /api/v1/mlmodels/
        
        // MOCK INTEGRATION: Bridge seed data and mock models
        let omModels: AIModel[] = (curatedModels as any[]).map(m => ({
            id: m.id,
            name: m.name,
            version: m.version,
            purpose: m.description,
            riskLevel: m.extension?.riskLevel || "Low",
            status: m.extension?.status || "Production",
            driftScore: m.usageSummary?.curr?.driftScore || 0,
            complianceStatus: m.extension?.complianceStatus || "Compliant",
            trainingData: m.extension?.trainingData || "N/A",
            standards: m.tags?.filter((t: any) => t.tagFQN.startsWith('Standard.')).map((t: any) => t.tagFQN.split('.').pop()) || []
        }));

        if (filter) {
            if (filter.riskLevel) {
                omModels = omModels.filter(m => m.riskLevel.toLowerCase() === filter.riskLevel!.toLowerCase());
            }
            if (filter.status) {
                omModels = omModels.filter(m => m.status.toLowerCase() === filter.status!.toLowerCase());
            }
        }

        return omModels;
    } catch (error) {
        console.error("Failed to fetch AI models from OpenMetadata:", error);
        return [];
    }
}
