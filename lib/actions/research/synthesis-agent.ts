'use server';

import { DiscoverySearchResults, SynthesisSummary } from '@/types/research';
import { getModel, instrumentedGenerateText } from '@/packages/core/agents/src/voltagent-config';

/**
 * Synthesizes multiple discovery search results into a coherent literature summary.
 * Routes through the AI SDK → voltagent-config → llama-server on Blackwell
 * (Qwen 35B MTP) when BLACKWELL_NATIVE_ENABLED=true; otherwise the configured provider.
 * Previously called https://ollama.clinivisa.com/v1/chat/completions with gemma4:31b directly.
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

    const systemPrompt = `You are a research synthesis expert. Analyze the following literature search results and provide a structured synthesis focusing on: ${synthesisFocus}.

Return ONLY valid JSON with: {
  "title": "Concise synthesis title",
  "summary": "1-2 sentence summary",
  "keyThemes": ["theme1", "theme2", "theme3", "theme4"],
  "evidenceQuality": { "overall": "High|Moderate|Low|Mixed", "byTheme": {} },
  "knowledgeGaps": ["gap1", "gap2"],
  "futureResearch": ["direction1", "direction2"],
  "recommendations": ["rec1", "rec2"]
}`;

    const llmResult = await instrumentedGenerateText({
      model: getModel('reasoning'),
      taskName: 'literature-synthesis',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: context },
      ],
      temperature: 0.2,
    });

    // Extract JSON object from model output (tolerate prose preamble or code fences).
    const text: string = llmResult.text ?? '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Synthesis response did not contain a JSON object');
    }
    const synthesis = JSON.parse(jsonMatch[0]);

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
