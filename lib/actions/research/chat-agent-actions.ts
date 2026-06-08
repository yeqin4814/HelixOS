'use server';

import { notebookService } from "@/lib/services/research/notebook-service";
import { getModel, instrumentedGenerateText } from "@/packages/core/agents/src/voltagent-config";
import type { SynthesisSummary, ChatMessage } from "@/types/research";

export async function sendNotebookChatMessage(
  notebookId: string, 
  messages: { role: 'user' | 'assistant', content: string }[]
): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    // 1. Fetch notebook context (findings + wiki)
    const notebook = await notebookService.getNotebook(notebookId);
    if (!notebook) {
        return { success: false, error: "Notebook not found." };
    }
    
    const context = `
EVIDENCE BASE:
${notebook.findings.map(f => `[${f.id}] ${f.title}: ${f.findings}`).join('\n')}

WIKI SYNTHESIS:
${(notebook.wikiSections || []).map(s => `## ${s.title}\n${s.content}`).join('\n\n')}
`;

    const systemPrompt = `You are the Helix Intelligence Assistant. You are currently assisting a researcher in a specialized Research Notebook.
Your goal is to answer questions based on the PROVIDED EVIDENCE BASE and WIKI SYNTHESIS.

Always cite the Finding ID (e.g. [finding_abc123]) when referencing evidence.
If the answer isn't in the evidence, be honest and say so, but offer to help look for it if the user wants.
Be scientific, precise, and helpful.`;

    const userPrompt = `CONTEXT:\n${context}\n\nUSER QUESTION: ${messages[messages.length - 1].content}`;

    // 2. Call LLM
    const result = await instrumentedGenerateText({
      model: getModel('reasoning'),
      taskName: 'notebook-chat',
      sessionId: notebookId,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.slice(0, -1),
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2
    });

    return { success: true, data: result.text };

  } catch (error) {
    console.error("[CHAT_AGENT] Error:", error);
    return { success: false, error: "Failed to process message." };
  }
}

/**
 * Synthesis-context chat (server-side). Used by AgentChat.tsx in the research notebook
 * synthesis panel. Routes through the AI SDK → voltagent-config → llama-server on
 * Blackwell (Qwen 35B MTP) when BLACKWELL_NATIVE_ENABLED=true; otherwise the configured
 * provider/endpoint. Replaces the previous browser-side fetch to ollama.clinivisa.com.
 */
export async function sendSynthesisChatMessage(
  synthesis: SynthesisSummary,
  history: ChatMessage[],
  userMessage: string
): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    const systemPrompt = `You are a research expert assistant. You have access to the following synthesis:

Title: ${synthesis.title}
Summary: ${synthesis.summary}
Key Themes: ${synthesis.keyThemes.join(', ')}
Evidence Quality: ${synthesis.evidenceQuality.overall}
Recommendations: ${synthesis.recommendations.join('; ')}
Knowledge Gaps: ${synthesis.knowledgeGaps.join('; ')}
Future Research: ${synthesis.futureResearch.join('; ')}

Source Counts:
- PubMed: ${synthesis.sourceCounts.pubmed}
- Clinical Trials: ${synthesis.sourceCounts.clinicalTrials}
- Cochrane: ${synthesis.sourceCounts.cochrane}

Answer questions about this synthesis in a clear, evidence-based manner. Reference the synthesis data when relevant.`;

    const result = await instrumentedGenerateText({
      model: getModel('reasoning'),
      taskName: 'synthesis-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.map(msg => ({ role: msg.role, content: msg.content })),
        { role: 'user', content: userMessage },
      ],
      temperature: 0.2,
    });

    return { success: true, data: result.text };
  } catch (error) {
    console.error("[SYNTHESIS_CHAT] Error:", error);
    const message = error instanceof Error ? error.message : 'Failed to process message.';
    return { success: false, error: message };
  }
}
