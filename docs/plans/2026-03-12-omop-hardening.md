# OMOP Hardening Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Thoroughly test and harden the OMOP conversion module, improving mapping accuracy for clinical codes and enhancing the robustness of the schema mapper and data transformation pipeline.

**Architecture:** 
1. **Enhanced Schema Mapping**: Expand `findBest` regex patterns in `lib/adapters/omopConverter.ts` to include more clinical and administrative variations.
2. **Robust Concept Grounding**: Improve the `mapSourceValueToStandardConcept` method to better handle fallback scenarios and improve confidence scoring.
3. **Comprehensive Loop Testing**: Create a robust Playwright test suite that iterates through a wide variety of clinical codes and schema variations to verify correctness.
4. **Deterministic Data Transformation**: Ensure all transformations are deterministic and handle edge cases like null values or missing mandatory fields.

**Tech Stack:** TypeScript, SQLite, Playwright, OMOP CDM v5.4.

---

### Task 1: Harden Schema Mapping Regex Patterns

**Files:**
- Modify: `lib/adapters/omopConverter.ts`
- Test: `/tmp/test_schema_mapper.ts`

**Step 1: Expand patterns in `findBest`**

Update `generateSchemaMapping` to include more robust patterns:
- Person: `^pat_no$`, `^patient_num$`, `^subject_id$`
- Visit: `^visit_no$`, `^enc_no$`, `^stay_id$`
- Condition: `^icd.*code$`, `^diag.*code$`, `^snomed$`
- Drug: `^rx_code$`, `^med_id$`, `^generic_name$`

**Step 2: Create a scratch test for schema mapping**

```typescript
// /tmp/test_schema_mapper.ts
import { OmopConverterAdapter } from '../lib/adapters/omopConverter';
import { db } from '../lib/db';

async function test() {
    const adapter = new OmopConverterAdapter();
    // Mock db.query for PRAGMA table_info
    const mockColumns = [
        { name: 'PAT_NO' },
        { name: 'ENC_NO' },
        { name: 'DIAG_CODE_ICD10' },
        { name: 'EVENT_DT' }
    ];
    
    // We'd need to mock the db properly or use a real table
    await db.execute('CREATE TABLE test_hardening (PAT_NO TEXT, ENC_NO TEXT, DIAG_CODE_ICD10 TEXT, EVENT_DT TEXT)');
    const mapping = await adapter.generateSchemaMapping('test_hardening');
    console.log(mapping);
    await db.execute('DROP TABLE test_hardening');
}
test();
```

**Step 3: Run the scratch test**

Run: `npx ts-node /tmp/test_schema_mapper.ts`
Expected: Mapping contains `person_source_value: 'pat_no'`, `visit_source_value: 'enc_no'`, etc.

**Step 4: Commit**

```bash
git add lib/adapters/omopConverter.ts
git commit -m "feat(omop): harden schema mapping regex patterns"
```

---

### Task 2: Improve Concept Grounding and Relationship Resolution

**Files:**
- Modify: `lib/adapters/omopConverter.ts`

**Step 1: Refine `mapSourceValueToStandardConcept`**

- Ensure `athenaAdapter.search` results are checked for 'Maps to' relationships even if multiple results exist.
- Improve the confidence score calculation to handle partial matches better.
- Add logging for why a certain mapping was chosen.

**Step 2: Test mapping with specific codes**

Create a scratch script to test mapping of `I48.91`, `E78.5`, `E11.9`.

```typescript
// /tmp/test_mapping_codes.ts
import { OmopConverterAdapter } from '../lib/adapters/omopConverter';
import { athenaAdapter } from '../lib/adapters/athena';

async function test() {
    const adapter = new OmopConverterAdapter();
    const creds = { /* mock or real creds */ };
    const codes = ['I48.91', 'E78.5', 'E11.9'];
    for (const code of codes) {
        const result = await adapter.mapSourceValueToStandardConcept(code, 'test_context', creds as any);
        console.log(`Code: ${code}, Mapping: ${result.proposed_concept_id} (${result.proposed_concept_name})`);
    }
}
test();
```

**Step 3: Run the scratch test**

Run: `npx ts-node /tmp/test_mapping_codes.ts`
Expected: Codes map to correct SNOMED concepts.

**Step 4: Commit**

```bash
git add lib/adapters/omopConverter.ts
git commit -m "feat(omop): improve concept grounding and relationship resolution"
```

---

### Task 3: Comprehensive Playwright Loop Test

**Files:**
- Create: `tests/omop-hardening-loop.test.ts`

**Step 1: Create a loop test that iterates through multiple scenarios**

```typescript
import { test, expect } from '@playwright/test';

const scenarios = [
    { code: 'I48.91', expectedName: /Atrial fibrillation/i },
    { code: 'E78.5', expectedName: /Hyperlipidemia/i },
    { code: 'E11.9', expectedName: /Type 2 diabetes mellitus/i }
];

test.describe('OMOP Hardening Loop', () => {
    for (const scenario of scenarios) {
        test(`Verify mapping for ${scenario.code}`, async ({ page }) => {
            // Re-use logic from omop-conversion-ralph-loop.test.ts
            // Navigate, upload, run cartographer, verify results
        });
    }
});
```

**Step 2: Run the loop test**

Run: `npx playwright test tests/omop-hardening-loop.test.ts`
Expected: All scenarios pass.

**Step 3: Commit**

```bash
git add tests/omop-hardening-loop.test.ts
git commit -m "test(omop): add comprehensive hardening loop test"
```
