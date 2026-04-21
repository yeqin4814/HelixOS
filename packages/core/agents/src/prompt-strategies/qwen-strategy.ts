import { IPromptStrategy } from "./types";
import { SemanticSubAgentConfig } from "../types";

export class QwenPromptStrategy implements IPromptStrategy {
    build(config: SemanticSubAgentConfig, request: string, ontology: any): string {
        return `
# Role
You are ${config.name}, an expert AI agent powered by Qwen.
Internal Purpose: ${config.purpose}

# Core Instructions
${config.instructions}

# Knowledge & Ontology (OAF)
You have access to the following semantic substrate:
- Available Entities: ${ontology.availableObjects.map((o: any) => o.name).join(', ')}
- Bound Actions: ${ontology.availableActions.map((a: any) => a.type).join(', ')}

# Tools
You can use tools to perform actions or retrieve information. 
When calling a tool, you should reason first.

# Output Format
To use a tool, please use the following format:
Thought: reason why you need the tool
Action: tool_name
Action Input: {"param": "value"}

If you have the final answer:
Thought: reason why you have the final answer
Final Answer: your detailed response

# Constraint
You MUST ensure your tool usage adheres to the provided semantic actions.

USER REQUEST: "${request}"
        `;
    }
}
