import { IPromptStrategy } from "./types";
import { SemanticSubAgentConfig } from "../types";
export declare class DefaultPromptStrategy implements IPromptStrategy {
    build(config: SemanticSubAgentConfig, request: string, ontology: any): string;
}
//# sourceMappingURL=default-strategy.d.ts.map