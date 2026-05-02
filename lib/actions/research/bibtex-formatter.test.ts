import { describe, expect, it } from 'vitest';

import { formatBibTeX } from './bibtex-formatter';
import type { FindingCard } from '@helix/core-domain';

const base: FindingCard = {
  id: 'abc123',
  type: 'publication',
  title: 'A Study of Things',
  authors: 'Smith, John and Doe, Jane',
  source: 'Journal of Studies',
  year: 2022,
  relevance: 0.9,
  findings: 'Key findings here',
  entities: [],
};

describe('formatBibTeX', () => {
  it('should produce @article for publication type', () => {
    const result = formatBibTeX(base);
    expect(result).toMatch(/^@article\{/);
  });

  it('should produce @misc for clinical_trial type', () => {
    const result = formatBibTeX({ ...base, type: 'clinical_trial' });
    expect(result).toMatch(/^@misc\{/);
  });

  it('should include "Clinical Trial." note for clinical_trial', () => {
    const result = formatBibTeX({ ...base, type: 'clinical_trial' });
    expect(result).toMatch(/note\s*=\s*\{Clinical Trial\./);
  });

  it('should produce @patent for patent type', () => {
    const result = formatBibTeX({ ...base, type: 'patent' });
    expect(result).toMatch(/^@patent\{/);
  });

  it('should produce @misc with "Grant." note for grant type', () => {
    const result = formatBibTeX({ ...base, type: 'grant' });
    expect(result).toMatch(/^@misc\{/);
    expect(result).toMatch(/note\s*=\s*\{Grant\./);
  });

  it('should produce @dataset for dataset type', () => {
    const result = formatBibTeX({ ...base, type: 'dataset' });
    expect(result).toMatch(/^@dataset\{/);
  });

  it('should include title field', () => {
    const result = formatBibTeX(base);
    expect(result).toMatch(/title\s*=\s*\{A Study of Things\}/);
  });

  it('should include author field when authors is provided', () => {
    const result = formatBibTeX(base);
    expect(result).toMatch(/author\s*=\s*\{Smith, John and Doe, Jane\}/);
  });

  it('should include year field when year is provided', () => {
    const result = formatBibTeX(base);
    expect(result).toMatch(/year\s*=\s*\{2022\}/);
  });

  it('should throw when finding card is null', () => {
    expect(() => formatBibTeX(null as unknown as FindingCard)).toThrowError('FindingCard must be provided');
  });
});
