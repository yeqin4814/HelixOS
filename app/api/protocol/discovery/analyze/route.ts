import { NextRequest, NextResponse } from 'next/server';
import { logger, fastModel } from '@/packages/core/agents/src/voltagent-config';
import { generateText } from 'ai';

export async function POST(req: NextRequest) {
    try {
        const { query, results } = await req.json();

        if (!query || !results || results.length === 0) {
            return NextResponse.json({ rankings: [], reasoning: "" });
        }

        logger.info(`[DISCOVERY ANALYZE] Librarian processing ${results.length} results`);

        const prompt = `You are The Evidence Librarian. 
            Search Query: "${query}"
            Candidates: ${JSON.stringify(results.map((r: any) => ({id: r.id, title: r.title, snippet: r.snippet})))}
            
            Rank the 5 most relevant studies for a clinical protocol researcher based on their likely impact on Target Trial Emulation (TTE) design.
            Return a JSON object: {"rankedIds": ["id1", "id2", ...], "reasoning": "..."}`;

        try {
            const { text } = await generateText({
                model: fastModel,
                prompt,
                system: "You are a professional medical librarian. Output only JSON."
            });
            
            const ranking = JSON.parse(text.replace(/```json\n|```$/g, '').trim());
            
            return NextResponse.json({
                rankedIds: ranking.rankedIds || [],
                reasoning: ranking.reasoning || ""
            });
        } catch (e: any) {
            logger.error(`Librarian ranking failed: ${e.message}`);
            return NextResponse.json({ error: 'Ranking failed' }, { status: 500 });
        }

    } catch (error: any) {
        logger.error(`[ANALYZE ERROR] ${error.message}`);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
