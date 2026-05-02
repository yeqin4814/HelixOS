/**
 * Parse markdown content for citation markers and extract structured references.
 *
 * Scans for [ID: xxx] markers anywhere in the content and returns their positions
 * and IDs. Used by WikiSectionCard to render clickable citations that open the
 * Reference Panel.
 *
 * @param content Markdown content string to parse
 * @returns Array of citation references in order of appearance
 * @throws Error if content is not a string
 */
export interface CitationRef {
  id: string;
  originalMarker: string;
  position: number;
}

export function parseCitationMarkers(content: string): CitationRef[] {
  if (typeof content !== 'string') {
    throw new Error('Content must be a string');
  }

  if (content.length === 0) {
    return [];
  }

  const citations: CitationRef[] = [];
  const regex = /(?<!\[)\[ID:\s*([^\s\]]+)\](?!\])/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const id = match[1];

    if (id.length > 0) {
      citations.push({
        id,
        originalMarker: match[0],
        position: match.index,
      });
    }
  }

  return citations;
}
