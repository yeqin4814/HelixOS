/**
 * Domain Types for Marketplace Assets
 * 
 * Following Interface Segregation Principle (ISP):
 * - BaseAsset: Core fields used in list views
 * - AssetDetails: Extended info for detail pages
 * - DataSchema: Schema info for datasets
 * 
 * Components only depend on the interface they need.
 */

// ============================================
// Value Types (addressing Primitive Obsession)
// ============================================

export type DataTier = "Gold" | "Silver" | "Bronze"
export type AssetStatus = "Active" | "Inactive" | "Deprecated"
export type AssetType = "Dataset" | "Stream" | "Registry" | "API"
export type DataDomain = "Clinical" | "Commercial" | "Operations" | "Finance"

// ============================================
// Core Interfaces (ISP-compliant)
// ============================================

/**
 * BaseAsset - Minimal interface for list/card views
 * Used by: AssetCard, search results, quick lookups
 */
export interface BaseAsset {
    id: string
    title: string
    domain: string
    type: string
    description: string
    trustScore: number
    freshness: string
    owner: string
    tier: DataTier
    standards?: string[]
}

/**
 * Contract information for external assets
 */
export interface AssetContract {
    id: string
    type: string
    renewal: string
}

/**
 * Stakeholder contact information
 */
export interface AssetStakeholders {
    owner: string
    steward: string
    tech: string
}

/**
 * Column/field schema for datasets
 */
export interface ColumnSchema {
    name: string
    type: string
    description: string
}

/**
 * Pharma Quality Excellence Framework dimensions
 */
export interface PharmaQuality {
    volume: number;      // 0-100
    reliability: number; // 0-100
    usability: number;   // 0-100
    compliance: number;  // 0-100
}

/**
 * AssetDetails - Extended information for detail pages
 * Extends BaseAsset with governance & operational metadata
 */
export interface AssetDetails extends BaseAsset {
    status: string
    source: string
    offering: string
    size: string
    rows: string
    contract: AssetContract
    stakeholders: AssetStakeholders
    columns: ColumnSchema[]
    pharmaQuality?: PharmaQuality
    vendorInfo?: {
        name: string;
        contact: string;
        sla: string;
        fqn: string;
    }
    licenseInfo?: {
        status: string;
        type: string;
        renewalDate: string;
        costCenter: string;
    }
}



// ============================================
// Type Guards
// ============================================

export function hasDetails(asset: BaseAsset): asset is AssetDetails {
    return 'status' in asset && 'source' in asset && 'contract' in asset
}

export function isDataset(asset: BaseAsset): boolean {
    return asset.type === "Dataset" || asset.type === "Registry"
}
