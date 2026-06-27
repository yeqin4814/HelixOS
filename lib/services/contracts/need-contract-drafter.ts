import type { NeedContractFormState } from './need-contract-form-model';

/**
 * Subset of the intake form an agent can confidently pre-fill from a free-text
 * decision brief. Every drafted field carries a confidence score and a
 * provenance string so the human reviewer can see *why* the value was proposed
 * and decide whether to accept it.
 */
export interface NeedContractDraft {
  fields: Partial<NeedContractFormState>;
  fieldConfidence: Partial<Record<keyof NeedContractFormState, number>>;
  provenance: Partial<Record<keyof NeedContractFormState, string>>;
  overallConfidence: number;
}

interface FieldExtraction<K extends keyof NeedContractFormState> {
  key: K;
  value: NeedContractFormState[K];
  confidence: number;
  provenance: string;
}

/** First sentence (or whole brief) — used as the decision intent seed. */
function firstSentence(brief: string): string {
  const match = brief.match(/[^.!?]+[.!?]?/);
  return (match ? match[0] : brief).trim();
}

function extractDecisionIntent(brief: string): FieldExtraction<'decision_intent'> | null {
  const intent = firstSentence(brief);
  if (!intent) return null;
  return {
    key: 'decision_intent',
    value: intent.replace(/[.!?]+$/, ''),
    confidence: 0.6,
    provenance: 'Lead sentence of the brief.',
  };
}

function extractPiiHandling(brief: string): FieldExtraction<'pii_handling'> | null {
  const lower = brief.toLowerCase();
  if (/\b(phi|identifiable|identified)\b/.test(lower) && !/de-?identif/.test(lower)) {
    return {
      key: 'pii_handling',
      value: 'identified',
      confidence: 0.8,
      provenance: 'Mentions identifiable PHI / identified data.',
    };
  }
  if (/de-?identif|anonymi[sz]ed/.test(lower)) {
    return {
      key: 'pii_handling',
      value: 'deidentified',
      confidence: 0.8,
      provenance: 'Mentions de-identified / anonymized data.',
    };
  }
  if (/\bno pii\b|without pii/.test(lower)) {
    return {
      key: 'pii_handling',
      value: 'none',
      confidence: 0.7,
      provenance: 'States no PII is needed.',
    };
  }
  return null;
}

const JURISDICTION_TOKENS: Array<{ token: RegExp; code: string; label: string }> = [
  { token: /\beu\b|gdpr|european union/i, code: 'EU', label: 'EU / GDPR reference' },
  { token: /\buk\b|united kingdom/i, code: 'UK', label: 'UK reference' },
  { token: /\bus\b|united states|hipaa/i, code: 'US', label: 'US / HIPAA reference' },
];

function extractJurisdiction(brief: string): FieldExtraction<'jurisdiction'> | null {
  for (const { token, code, label } of JURISDICTION_TOKENS) {
    if (token.test(brief)) {
      return {
        key: 'jurisdiction',
        value: code,
        confidence: 0.7,
        provenance: label,
      };
    }
  }
  return null;
}

function extractCostCeiling(brief: string): FieldExtraction<'cost_ceiling_usd'> | null {
  // $75,000 or $75000
  const dollar = brief.match(/\$\s*([\d,]+)(?:\.\d+)?/);
  if (dollar) {
    const value = Number(dollar[1].replace(/,/g, ''));
    if (Number.isFinite(value) && value > 0) {
      return {
        key: 'cost_ceiling_usd',
        value,
        confidence: 0.85,
        provenance: `Parsed dollar amount "${dollar[0].trim()}".`,
      };
    }
  }
  // 50k / 50 k shorthand
  const shorthand = brief.match(/\b(\d+(?:\.\d+)?)\s*k\b/i);
  if (shorthand) {
    const value = Math.round(Number(shorthand[1]) * 1000);
    if (Number.isFinite(value) && value > 0) {
      return {
        key: 'cost_ceiling_usd',
        value,
        confidence: 0.7,
        provenance: `Parsed shorthand "${shorthand[0].trim()}".`,
      };
    }
  }
  return null;
}

function extractDayCount(
  brief: string,
  key: 'retention_days' | 'lookback_days',
  keyword: RegExp,
  provenanceLabel: string
): FieldExtraction<typeof key> | null {
  const match = brief.match(keyword);
  if (!match) return null;
  // The keyword regexes use two alternations, each with its own capture group;
  // take whichever matched.
  const value = Number(match[1] ?? match[2]);
  if (!Number.isFinite(value) || value <= 0) return null;
  return {
    key,
    value,
    confidence: 0.75,
    provenance: `${provenanceLabel} ("${match[0].trim()}").`,
  };
}

function extractPopulation(brief: string): FieldExtraction<'population_description'> | null {
  const sentence = brief
    .split(/(?<=[.!?])\s+/)
    .find((s) => /\b(patients?|adults?|population|cohort|subjects?)\b/i.test(s));
  if (!sentence) return null;
  return {
    key: 'population_description',
    value: sentence.trim().replace(/[.!?]+$/, ''),
    confidence: 0.55,
    provenance: 'Sentence describing the patient population.',
  };
}

/**
 * Deterministically draft a NeedContract intake form from a free-text brief.
 *
 * Pure and side-effect free: the same brief always yields the same draft. The
 * heuristics here are intentionally explainable (keyword + numeric parsing) so
 * provenance is honest; this function is the swappable seam where an LLM-backed
 * extractor can later be substituted while preserving the same contract.
 */
export function draftNeedContractFromBrief(brief: string): NeedContractDraft {
  const trimmed = brief.trim();
  if (!trimmed) {
    return { fields: {}, fieldConfidence: {}, provenance: {}, overallConfidence: 0 };
  }

  const extractions: Array<FieldExtraction<keyof NeedContractFormState> | null> = [
    extractDecisionIntent(trimmed),
    extractPopulation(trimmed),
    extractPiiHandling(trimmed),
    extractJurisdiction(trimmed),
    extractCostCeiling(trimmed),
    extractDayCount(
      trimmed,
      'retention_days',
      /retain(?:ed|ing)?[^\d]{0,20}(\d+)\s*[- ]?days?|(\d+)\s*[- ]?day retention/i,
      'Retention window'
    ),
    extractDayCount(
      trimmed,
      'lookback_days',
      /(\d+)\s*[- ]?days?\s*lookback|lookback[^\d]{0,20}(\d+)\s*[- ]?days?/i,
      'Lookback window'
    ),
  ];

  const fields: Partial<NeedContractFormState> = {};
  const fieldConfidence: Partial<Record<keyof NeedContractFormState, number>> = {};
  const provenance: Partial<Record<keyof NeedContractFormState, string>> = {};

  for (const ex of extractions) {
    if (!ex) continue;
    (fields[ex.key] as NeedContractFormState[typeof ex.key]) = ex.value;
    fieldConfidence[ex.key] = ex.confidence;
    provenance[ex.key] = ex.provenance;
  }

  const confidences = Object.values(fieldConfidence);
  const overallConfidence = confidences.length
    ? Number(
        (
          confidences.reduce((sum, c) => sum + c, 0) /
          confidences.length
        ).toFixed(3)
      )
    : 0;

  return { fields, fieldConfidence, provenance, overallConfidence };
}
