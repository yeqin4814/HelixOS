import curatedDatasets from "../../../scripts/db/seed/seed-marketplace-catalogue.json";
import { AssetDetails, DataTier } from "@/lib/domain/asset-types";
import { Domain } from "@/lib/domain/marketplace/domain";
import { AIModel, RiskLevel, ModelStatus, ComplianceStatus } from "@/lib/domain/entities/ai-model";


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
    dataQuality?: { score: number };
    status?: string;
    updatedAt?: string;
  };
}
import { MOCK_MODELS } from "@/lib/data/mock-models";

export async function searchEnterpriseCatalog(query: string): Promise<AssetDetails[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=table_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error(`UPSTREAM_API_UNAVAILABLE: ${response.status}`);

    const data = await response.json();
    const hits = (data.hits?.hits || []) as OMHit[];

    return hits.map((hit): AssetDetails => {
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
        columns: source.columns?.map((c) => ({
          name: c.name,
          type: c.dataType,
          description: c.description || ""
        })) || []
      };
    });
  } catch (error) {
    console.warn('Enterprise search API unavailable, falling back to local registry:', error);
    // Fallback: search across curated datasets
    return (curatedDatasets as CuratedDataset[])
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
        columns: (d.schema || []).map(s => ({ ...s, description: s.description || "" }))
      }));
  }
}

export async function searchAIModels(query: string): Promise<AIModel[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=mlmodel_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error(`UPSTREAM_API_UNAVAILABLE: ${response.status}`);

    const data = await response.json();
    const hits = (data.hits?.hits || []) as OMHit[];

    return hits.map((hit) => {
      const source = hit._source;
      return {
        id: source.id,
        name: source.displayName || source.name,
        version: "1.0.0",
        purpose: source.description || "Enterprise AI Service",
        status: (source.status as ModelStatus) || "Production",
        riskLevel: "Low" as RiskLevel,
        driftScore: 0,
        complianceStatus: "Compliant" as ComplianceStatus,
        trainingData: "Internal Enterprise Data",
        lastUpdated: source.updatedAt || new Date().toISOString()
      } as AIModel;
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
        version: m.version || "1.0.0",
        purpose: m.purpose || "Mock Model",
        status: (m.status as ModelStatus) || "Production",
        riskLevel: (m.riskLevel as RiskLevel) || "Low",
        driftScore: m.driftScore || 0,
        complianceStatus: (m.complianceStatus as ComplianceStatus) || "Compliant",
        trainingData: m.trainingData || "Mock Data",
        lastUpdated: new Date().toISOString()
      } as AIModel));
  }
}

export async function searchDataProducts(query: string): Promise<unknown[]> {
  try {
    const response = await fetch(`/api/marketplace/metadata?index=data_product_search_index&path=search/query?q=${encodeURIComponent(query)}&size=20`);
    if (!response.ok) throw new Error(`UPSTREAM_API_UNAVAILABLE: ${response.status}`);

    const data = await response.json();
    const hits = (data.hits?.hits || []) as OMHit[];

    return hits.map((hit) => {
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
    return (curatedDatasets as CuratedDataset[])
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
