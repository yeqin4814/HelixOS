import { useState } from "react";
import { AgentMessage } from "@/components/features/agentic-dqm/agent-board";

export const useAgentBoard = () => {
    const [agentMessages, setAgentMessages] = useState<AgentMessage[]>([
        { agent: 'lex', role: 'assistant', content: "Lexicographer here. I'm monitoring the Athena concept IDs for any domain shifts during the join." },
        { agent: 'provost', role: 'assistant', content: "Acknowledged. I'll verify the clinical feasibility of inferred units in the Measurement payload." }
    ]);

    const addMessage = (msg: AgentMessage) => {
        setAgentMessages(prev => [...prev, msg]);
    };

    const handleApplySuggestion = (suggestion: string) => {
        addMessage({
            agent: 'user',
            role: 'user',
            content: `Applying suggestion: ${suggestion}`
        });

        // Mocking agent response to adjustment
        setTimeout(() => {
            addMessage({
                agent: 'lex',
                role: 'assistant',
                content: `Logic updated. Re-indexing semantic graph for ${suggestion}...`
            });
        }, 1000);
    };

    return {
        agentMessages,
        setAgentMessages,
        addMessage,
        handleApplySuggestion
    };
};
