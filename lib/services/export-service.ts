import { CochraneResult } from '@/types/research'

/**
 * Generate an APA formatted citation for a Cochrane result
 */
export function formatCitationAPA(result: CochraneResult): string {
  const authors = formatAuthorsAPA(result.authors)
  const year = result.publicationYear
  const title = result.title
  const doi = result.doi ? `https://doi.org/${result.doi}` : ''

  let citation = `${authors} (${year}). ${title}`
  
  if (doi) {
    citation += `. ${doi}`
  }
  
  return citation
}

/**
 * Generate a Harvard formatted citation for a Cochrane result
 */
export function formatCitationHarvard(result: CochraneResult): string {
  const authors = formatAuthorsHarvard(result.authors)
  const year = result.publicationYear
  const title = result.title
  const doi = result.doi ? `https://doi.org/${result.doi}` : ''

  let citation = `${authors}, ${year}. ${title}`
  
  if (doi) {
    citation += `. ${doi}`
  }
  
  return citation
}

/**
 * Format authors array for APA style (Smith, J., & Johnson, M. or Smith, J., Johnson, M., & Williams, K. or Smith, J. et al. when 3+)
 */
function formatAuthorsAPA(authors: string[]): string {
  if (authors.length === 0) return 'Unknown'
  if (authors.length === 1) return authors[0]
  if (authors.length === 2) return `${authors[0]}, & ${authors[1]}`
  
  // 3 authors: include all with ampersand before last
  // More than 3: use et al.
  if (authors.length === 3) {
    return `${authors[0]}, ${authors[1]}, & ${authors[2]}`
  }
  
  // 4+ authors: "First et al."
  return `${authors[0]} et al.`
}

/**
 * Format authors array for Harvard style (Smith, J., Johnson, M., Williams, K.)
 */
function formatAuthorsHarvard(authors: string[]): string {
  if (authors.length === 0) return 'Unknown'
  return authors.join(', ')
}

/**
 * Generate a markdown formatted summary of a Cochrane result
 */
export function generateMarkdownSummary(
  result: CochraneResult,
  citationFormat: 'APA' | 'Harvard' = 'APA'
): string {
  const summary = result.evidenceSummary
  const citation = citationFormat === 'APA' 
    ? formatCitationAPA(result)
    : formatCitationHarvard(result)

  const mainFindings = summary?.mainFindings ?? []
  const findingsMarkdown = mainFindings.length > 0
    ? mainFindings.map((f) => `- ${f}`).join('\n')
    : '- No findings specified'

  const limitations = summary?.limitations ?? []
  const limitationsMarkdown = limitations.length > 0
    ? limitations.map((l) => `- ${l}`).join('\n')
    : '- None specified'

  return `# ${result.title}

## Citation
${citation}

## Authors
${result.authors.join(', ')}

## Publication Year
${result.publicationYear}

## Evidence Quality
**GRADE Rating**: ${summary?.gradeRating || 'Not assessed'}

## Main Findings
${findingsMarkdown}

## Studies & Participants
- **Number of Studies**: ${summary?.numStudies || 'Not specified'}
- **Number of Participants**: ${summary?.numParticipants || 'Not specified'}

## Risk of Bias
${summary?.riskOfBias || 'Not assessed'}

## Conclusion
${summary?.conclusion || 'Not available'}

## Limitations
${limitationsMarkdown}

## Source
[View on Cochrane Library](${result.url})

---
*Exported from Helix Research Notebook*
`
}

/**
 * Generate a plaintext formatted summary of a Cochrane result
 */
export function generatePlaintextSummary(result: CochraneResult): string {
  const summary = result.evidenceSummary

  const mainFindings = summary?.mainFindings ?? []
  const findingsText = mainFindings.length > 0
    ? mainFindings.map((f) => `  - ${f}`).join('\n')
    : '  - No findings specified'

  const limitations = summary?.limitations ?? []
  const limitationsText = limitations.length > 0
    ? limitations.map((l) => `  - ${l}`).join('\n')
    : '  - None specified'

  return `
TITLE
${result.title}

CITATION
${formatCitationAPA(result)}

AUTHORS
${result.authors.join(', ')}

PUBLICATION YEAR
${result.publicationYear}

EVIDENCE QUALITY (GRADE)
${summary?.gradeRating || 'Not assessed'}

MAIN FINDINGS
${findingsText}

STUDIES & PARTICIPANTS
  Number of Studies: ${summary?.numStudies || 'Not specified'}
  Number of Participants: ${summary?.numParticipants || 'Not specified'}

RISK OF BIAS
${summary?.riskOfBias || 'Not assessed'}

CONCLUSION
${summary?.conclusion || 'Not available'}

LIMITATIONS
${limitationsText}

SOURCE
View on Cochrane Library: ${result.url}

---
Exported from Helix Research Notebook
`.trim()
}

/**
 * Generate a plaintext summary in a specific format
 * Supports 'markdown', 'plaintext', and 'pdf'
 */
export function generateSummary(
  result: CochraneResult,
  format: 'markdown' | 'plaintext' | 'pdf' = 'markdown',
  citationFormat: 'APA' | 'Harvard' = 'APA'
): string {
  switch (format) {
    case 'plaintext':
      return generatePlaintextSummary(result)
    case 'pdf':
      // PDF format is same as markdown for content, but would be converted by PDF library
      return generateMarkdownSummary(result, citationFormat)
    case 'markdown':
    default:
      return generateMarkdownSummary(result, citationFormat)
  }
}
