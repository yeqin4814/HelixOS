# External Integrations - HelixOS

**Last updated:** 2026-03-31T11:28:28Z
**Confidence:** Medium

## Auth & Access

| System | Purpose | Status |
|--------|---------|--------|
| **Better Auth** | Standardized authentication flow | Active |
| **Persona-based Access**| Domain-specific role management | Core Layer |

## Communication & Notification

| Provider | Purpose | Status |
|----------|---------|--------|
| **Resend** | Transactional email & reports | Active |
| **Slack/Discord** | Real-time project updates | Webhook config |

## Data & Infrastructure

| Provider | Purpose | Type |
|----------|---------|------|
| **Turso (LibSQL)** | Distributed SQLite for research | DB-Client |
| **Snowflake** | Clinical Data Warehouse | Enterprise DB |
| **PostgreSQL**| Primary app persistence | Backend DB |

## Project & Knowledge Management

| Service | Integration Point | Purpose |
|---------|-------------------|---------|
| **Linear** | `@linear/sdk` | Task tracking & bug reporting |
| **OpenRouter** | `ai` SDK compatible | Model-agnostic AI provider |

## Local Files & Ingestion

| Format | Library | Purpose |
|--------|---------|---------|
| **PDF** | `pdf-parse` | Scientific literature ingestion |
| **Word (.docx)** | `docx`, `mammoth` | Clinical reports ingestion |
| **CSV/TSV** | `papaparse` | Tabular data processing |
| **ZIP** | `jszip` | Packed research archives |
