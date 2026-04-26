'use server';

import { WikiRepository } from "./wiki-repository";
import { getModel, instrumentedGenerateText } from "@/packages/core/agents/src/voltagent-config";
import { ChatMessage } from "@/types/research";

export async function sendNotebookChatMessage(
  notebookId: string, 
  messages: { role: 'user' | 'assistant', content: string }[]
): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    // 1. Fetch notebook context (findings + wiki)
    const findings = await WikiRepository.getFindings(notebookId);
    const wiki = await WikiRepository.getWikiSections(notebookId);
    
    const context = `
EVIDENCE BASE:
${findings.map(f => `[${f.id}] ${f.title}: ${f.findings}`).join('\n')}

WIKI SYNTHESIS:
${wiki.map(s => `## ${s.title}\n${s.content}`).join('\n\n')}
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
