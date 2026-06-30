# Store Ownership Map

## Purpose

This map defines the owning store seams for active route surfaces and flags legacy paths that must remain out of active route imports.

## Route Ownership

| Route Surface | Primary Store/Hook Owner | Allowed Store Seams | Disallowed Legacy Seams |
| --- | --- | --- | --- |
| Evidence Center | `useEvidencePortfolio` (`components/features/evidence-center/hooks`) | `@helix/evidence-center` hooks and local route state | `@/lib/stores/protocol-store`, `@/lib/stores/protocol-store.legacy` |
| Research Notebook | `useScreeningStore` (`lib/stores/screening-store`) | notebook research action contracts and screening store | protocol legacy store paths |
| Protocol Engine | `protocol-store-composed` (`lib/stores/protocol-store-composed`) | composed protocol store and protocol slices | `protocol-store.legacy` direct route imports |

## Enforcement Notes

- Route modules should import domain hooks/composed stores, not legacy store entrypoints.
- Legacy store files remain allowed for migration shims only, not for active route ownership.
- Conformance tests in `tests/unit/__tests__/architecture` should guard this contract.
