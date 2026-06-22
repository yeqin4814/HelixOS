import { useState, useCallback, useEffect } from "react";
import { evidenceAgent, AgentMessage } from "@/lib/agents/evidence-agent";

interface EvidenceAgentContext {
  therapeuticArea: string;
  product: string;
}

function buildGreeting(context: EvidenceAgentContext): AgentMessage {
  return {
    id: '1',
    role: 'agent',
    content: `I am your Evidence Agent. I can help you surface scientific findings, identify evidence gaps, and synthesize medical intelligence for ${context.product}. What should we investigate first?`,
    timestamp: new Date()
  };
}

export function useEvidenceAgent(context: EvidenceAgentContext) {
  const [messages, setMessages] = useState<AgentMessage[]>(() => [
    buildGreeting(context)
  ]);
  const [isThinking, setIsThinking] = useState(false);

  // Keep the greeting in sync with the live Focus/Product selection — but only
  // while the conversation is untouched, so an in-progress chat is never wiped.
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === '1'
        ? [buildGreeting(context)]
        : prev,
    );
  }, [context.therapeuticArea, context.product]);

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
