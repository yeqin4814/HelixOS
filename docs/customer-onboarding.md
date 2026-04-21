# Customer Onboarding Guide

This guide covers how to onboard a new customer to Helix OS, from initial scaffolding to production deployment.

## Quick Start

```bash
# Scaffold a new customer
./scripts/onboard-customer.sh "Eli Lilly" enterprise aws
```

This creates:

```
customers/eli-lilly/
├── helix.manifest.json    # Configuration manifest
├── branding/              # Logo, colors, assets
└── infra/                 # Terraform templates (copied from templates/aws/)
```

## The Customer Manifest

The manifest at `customers/<id>/helix.manifest.json` defines everything about a customer's deployment:

```json
{
  "customer": {
    "id": "eli-lilly",
    "name": "Eli Lilly",
    "tier": "enterprise",
    "cloud": "aws",
    "region": "us-east-1"
  },
  "modules": [
    "@helix/observability",
    "@helix/quality",
    "@helix/contracts",
    "@helix/insights"
  ],
  "suites": ["@helix/suite-data-office"],
  "personas": ["admin", "operations_lead", "business_user", "cdo"],
  "branding": {
    "appName": "Eli Lilly Data Platform",
    "primaryColor": "#D52B1E",
    "logoPath": "./branding/logo.svg"
  },
  "features": {
    "sso": true,
    "audit_log": true
  },
  "env": {
    "TURSO_DATABASE_URL": "",
    "BETTER_AUTH_SECRET": ""
  }
}
```

### Manifest Fields

| Field | Description |
|---|---|
| `customer.id` | URL-safe identifier |
| `customer.tier` | `starter`, `professional`, or `enterprise` |
| `customer.cloud` | `aws`, `azure`, or `gcp` |
| `customer.region` | Cloud region for deployment |
| `modules` | Licensed `@helix/*` domain packages |
| `suites` | Pre-bundled module groups (optional — alternative to listing individual modules) |
| `personas` | User roles enabled for this customer |
| `branding` | Visual customization |
| `features` | Feature flags |
| `env` | Environment variables (secrets should be injected at deploy time, not stored here) |

### Available Modules

| Module | Category | Description |
|---|---|---|
| `@helix/jarvis` | Executive | AI executive assistant (three.js) |
| `@helix/canvas` | Data | Data mapping canvas |
| `@helix/lineage` | Operations | Data lineage tracking |
| `@helix/contracts` | Admin | Data contracts management |
| `@helix/insights` | Business | Business intelligence dashboards |
| `@helix/observability` | Operations | System observability |
| `@helix/quality` | Operations | Data quality monitoring |
| `@helix/triage` | Operations | Issue triage |
| `@helix/marketplace` | Platform | Agent marketplace |
| `@helix/easl` | Research | EASL clinical research |
| `@helix/ai-registry` | Data | AI model registry |
| `@helix/omop` | Data | OMOP CDM conversion |
| `@helix/policy` | Governance | Data governance policies |
| `@helix/evidence-center` | Research | Evidence & protocol management |
| `@helix/research` | Research | Research lab & notebooks |
| `@helix/command-center` | Executive | Operations command center |

### Available Suites

| Suite | Included Personas | Key Modules |
|---|---|---|
| `@helix/suite-data-office` | admin, operations_lead, cdo | contracts, lineage, quality, observability, canvas, ai-registry, omop, policy |
| `@helix/suite-research` | scientist | easl, evidence-center, research |
| `@helix/suite-business` | business_user, medtech_user | insights, triage, marketplace |

## Building the Customer Image

```bash
# Validate the manifest
npx @helix/customer-builder validate --manifest customers/eli-lilly/helix.manifest.json

# Build the customer-specific Next.js app
npx @helix/customer-builder build \
  --manifest customers/eli-lilly/helix.manifest.json \
  --output dist/eli-lilly

# Build the Docker image
cd dist/eli-lilly
docker build -t ghcr.io/your-org/helix-eli-lilly:latest .
```

## Deploying

### Option A: CI/CD (Recommended)

Push the manifest to the repository. The `build-customer.yml` GitHub Action automatically:

1. Validates the manifest
2. Builds the customer-specific Next.js app
3. Builds and pushes the Docker image to GitHub Container Registry
4. Tags the image with the git SHA and `latest`

### Option B: Manual Terraform

```bash
cd customers/eli-lilly/infra

terraform init
terraform apply \
  -var="customer_id=eli-lilly" \
  -var="image_uri=ghcr.io/your-org/helix-eli-lilly:latest" \
  -var="region=us-east-1"
```

### Cloud-Specific Notes

**AWS (ECS Fargate)**: Template deploys an ALB + ECS service with 2 tasks. Requires an ACM certificate for HTTPS.

**Azure (Container Apps)**: Template deploys an Azure Container App with auto-scaling (2-10 replicas). Includes built-in HTTPS.

**GCP (Cloud Run)**: Template deploys a Cloud Run service with auto-scaling (2-10 instances). Includes built-in HTTPS.

## Updating a Customer

1. Edit `customers/<id>/helix.manifest.json` (add/remove modules, change config)
2. Commit and push — CI rebuilds the image automatically
3. Terraform `apply` or container orchestrator pulls the new image

## Branding

Place assets in `customers/<id>/branding/`:
- `logo.svg` — App logo (referenced by `branding.logoPath`)
- Additional assets as needed

The `branding.primaryColor` and `branding.appName` are injected into the build.

## Security Notes

- Never commit secrets (API keys, database tokens) to `helix.manifest.json`
- Use the `env` field for documentation only; inject real values via your cloud's secret manager
- Each customer gets an isolated database — set `TURSO_DATABASE_URL` per deployment
- Auth secrets (`BETTER_AUTH_SECRET`) must be unique per customer
