import type { FindingCard } from '@helix/core-domain';

const TYPE_MAP: Record<FindingCard['type'], string> = {
  publication: 'article',
  clinical_trial: 'misc',
  patent: 'patent',
  grant: 'misc',
  dataset: 'dataset',
};

const NOTE_PREFIX: Partial<Record<FindingCard['type'], string>> = {
  clinical_trial: 'Clinical Trial.',
  grant: 'Grant.',
};

/** Replace non-alphanumeric characters with hyphens for the BibTeX key. */
function escapeKey(id: string): string {
  return id.replace(/[^a-zA-Z0-9]/g, '-');
}

/** Escape braces and normalise whitespace in field values. */
function escapeField(value: string): string {
  return value.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Formats a FindingCard as a BibTeX entry string.
 */
export function formatBibTeX(card: FindingCard): string {
  if (!card) {
    throw new Error('FindingCard must be provided');
  }

  const entryType = TYPE_MAP[card.type];
  const key = escapeKey(card.id);
  const fields: string[] = [];

  fields.push(`  title = {${escapeField(card.title)}}`);

  if (card.authors) {
    fields.push(`  author = {${escapeField(card.authors)}}`);
  }

  if (card.year !== undefined) {
    fields.push(`  year = {${card.year}}`);
  }

  fields.push(`  journal = {${escapeField(card.source)}}`);

  if (card.url) {
    fields.push(`  url = {${escapeField(card.url)}}`);
  }

  const notePrefix = NOTE_PREFIX[card.type];
  if (notePrefix) {
    fields.push(`  note = {${notePrefix}}`);
  }

  return `@${entryType}{${key},\n${fields.join(',\n')}\n}`;
}
