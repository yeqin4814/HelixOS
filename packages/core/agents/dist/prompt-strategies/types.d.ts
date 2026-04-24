import { SemanticSubAgentConfig } from "../types";
export interface IPromptStrategy {
    build(config: SemanticSubAgentConfig, request: string, ontology: any): string;
}
//# sourceMappingURL=types.d.ts.map