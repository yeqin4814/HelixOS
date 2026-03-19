# Design: Vendor & License Metadata Integration (Hybrid Reference Model)

## Context
Helix OS needs to manage metadata for external data vendors (e.g., IQVIA, Clinivisa) who license multiple datasets to the platform. We need to support:
- **Discovery**: Filtering and finding assets by vendor in the Marketplace.
- **Operations**: Tracking contract renewals, costs, and procurement contacts.
- **Governance**: Auditing vendor compliance and lineage.

## Architecture: Hybrid Reference Model
To avoid metadata silos while keeping sensitive operational details secure, we use a hybrid approach.

### 1. OpenMetadata (Discovery & Lineage)
OpenMetadata acts as the "Technical Source of Truth."
- **Glossary Category**: `Vendor` (FQN: `Vendor`)
- **Glossary Terms**: Individual vendors (e.g., `Vendor.Clinivisa`, `Vendor.IQVIA`)
- **Mapping**: Data Tables and Data Products are tagged with the specific Vendor Glossary Term.
- **Benefit**: Vendor becomes a first-class search dimension in the data catalog.

### 2. Helix OS Database (Operational & Business)
Helix OS stores sensitive, business-heavy details that are not suitable for a general-purpose technical catalog.
- **Schema**:
    - **`vendors` Table**: Stores global company info (legal name, procurement contact, global SLA).
    - **`license_agreements` Table**: Maps a Vendor to a specific asset in OpenMetadata (Table or DataProduct FQN). Stores `renewalDate`, `costCenter`, `licenseStatus`, `licenseType`.
- **Benefit**: Full flexibility for procurement logic and financial tracking.

## Integration Flow
1. **Frontend Hydration**: When the `AssetDetails` page loads, it fetches technical metadata from OM.
2. **Local Join**: The `assetFqn` from OM is used to query the Helix `license_agreements` table.
3. **Unified View**: The UI merges these inputs into a single "Vendor & Procurement" card.

## Implementation Path
1. **OM Initialization**: Create `Vendor` glossary and terms via the OM API.
2. **Schema Update**: Update local Prisma/SQL schema for `Vendor` and `LicenseAgreement`.
3. **Service Logic**: Update `fetchMarketplaceProducts` and `fetchMarketplaceAssets` to enrich technical records with operational tags.
4. **UI**: Add Vendor-specific information to the `ProductCard` and `AssetDetails` views.

## Success Criteria
- [ ] Users can filter by Vendor in the Marketplace.
- [ ] Asset detail pages display current license status and renewal dates.
- [ ] One vendor can be correctly linked to multiple licensed assets in the local DB.
