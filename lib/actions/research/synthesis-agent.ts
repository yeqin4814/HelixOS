'use server';

import { DiscoverySearchResults, SynthesisSummary } from '@/types/research';

/**
 * Synthesizes multiple discovery search results into coherent literature summary
 * using gemma4:31b AI model via Ollama
 */
export async function synthesizeResults(
  results: DiscoverySearchResults,
  synthesisFocus: string = 'General'
): Promise<SynthesisSummary> {
  try {
    // Prepare results summary for prompt - limit to top 10 of each source for context length
    const pubmedTop = results.pubmed.slice(0, 10);
    const trialsTop = results.clinicalTrials.slice(0, 10);
    const cochraneTop = results.cochrane.slice(0, 10);

    // Build context for agent
    const context = `
## PubMed Articles (${results.pubmed.length} total)
${pubmedTop.map((r) => `- ${r.title} (${r.journal}, ${r.publicationYear})`).join('\n')}

## Clinical Trials (${results.clinicalTrials.length} total)
${trialsTop.map((r) => `- ${r.title} (${r.status}, Phase ${r.phase})`).join('\n')}

## Cochrane Reviews (${results.cochrane.length} total)
${cochraneTop.map((r) => `- ${r.title} (${r.publicationYear})`).join('\n')}
    `;

    // Call gemma4:31b to synthesize
    const response = await fetch('https://ollama.clinivisa.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemma4:31b',
        messages: [
          {
            role: 'system',
            content: `You are a research synthesis expert. Analyze the following literature search results and provide a structured synthesis focusing on: ${synthesisFocus}. 
            
Return ONLY valid JSON with: {
  "title": "Concise synthesis title",
  "summary": "1-2 sentence summary",
  "keyThemes": ["theme1", "theme2", "theme3", "theme4"],
  "evidenceQuality": { "overall": "High|Moderate|Low|Mixed", "byTheme": {} },
  "knowledgeGaps": ["gap1", "gap2"],
  "futureResearch": ["direction1", "direction2"],
  "recommendations": ["rec1", "rec2"]
}`,
          },
          {
            role: 'user',
            content: context,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Synthesis API failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const synthesis = JSON.parse(data.choices[0].message.content);

    return {
      ...synthesis,
      focus: synthesisFocus,
      sourceCounts: {
        pubmed: results.pubmed.length,
        clinicalTrials: results.clinicalTrials.length,
        cochrane: results.cochrane.length,
      },
      generatedAt: new Date(),
    } as SynthesisSummary;
  } catch (error) {
    console.error('Synthesis failed:', error);
    throw error;
  }
}
