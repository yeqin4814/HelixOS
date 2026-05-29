import { useState, useCallback } from "react";
import { evidenceAgent, AgentMessage } from "@/lib/agents/evidence-agent";

interface EvidenceAgentContext {
  therapeuticArea: string;
  product: string;
}

export function useEvidenceAgent(context: EvidenceAgentContext) {
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: '1',
      role: 'agent',
      content: `I am your Evidence Agent. I can help you surface scientific findings, identify evidence gaps, and synthesize medical intelligence for ${context.product}. What should we investigate first?`,
      timestamp: new Date()
    }
  ]);
  const [isThinking, setIsThinking] = useState(false);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMsg: AgentMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsThinking(true);

    // Simulate thinking delay for better UX
    setTimeout(async () => {
      const response = await evidenceAgent.getResponse(text, context);
      const agentMsg: AgentMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: response,
        timestamp: new Date(),
        status: 'done'
      };
      setMessages(prev => [...prev, agentMsg]);
      setIsThinking(false);
    }, 1500);
  }, [context]);

  return {
    messages,
    isThinking,
    sendMessage
  };
}
