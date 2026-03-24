# Helix OS Database Schema Summary

This document provides a high-level overview of the database schemas used in Helix OS, covering core application state, user management, and health data modeling (OMOP).

## 1. Core Application Schema (`schema_dump.json`)
The primary application database manages users, sessions, and authentication.

| Table | Purpose | Key Fields |
| :--- | :--- | :--- |
| **user** | Identity management | `name`, `email` (unique), `role`, `image` |
| **session** | User sessions & security | `token`, `expiresAt`, `userId` |
| **account** | OAuth/Provider links | `providerId`, `accessToken`, `userId` |
| **verification**| Email/Identity verify | `identifier`, `value`, `expiresAt` |

## 2. Operational & Marketplace Schema
Used by `lib/db` and referenced in `product-service.ts` / `vendor-service.ts`.

| Table | Purpose | Key Fields |
| :--- | :--- | :--- |
| **vendors** | Data provider metadata | `fqn`, `name`, `procurement_contact`, `global_sla` |
| **license_agreements** | Legal/Financial tracking | `asset_fqn`, `vendor_fqn`, `license_status`, `cost_center` |
| **workflow_studies** | protocol lifecycle | `id`, `status` (e.g., 'locked', 'draft') |

## 3. Clinical Research Schema (OMOP CDM)
Defined in `OMOP_ddl_processed.sql`. Helix OS uses a standardized OMOP Common Data Model for clinical evidence generation.

*   **synthea_conditions**: Patient condition records (e.g., Prediabetes).
*   **patient**: Core demographic data.
*   **drug_exposure**: Medication history linked to RxNorm.

## 4. Search & Metadata Indexes (Elasticsearch/OpenMetadata)
Helix OS proxies searches to these indexes via `/api/marketplace/metadata`.

*   **table_search_index**: Enterprise datasets.
*   **mlmodel_search_index**: AI/ML models.
*   **data_product_search_index**: Packaged data products.
