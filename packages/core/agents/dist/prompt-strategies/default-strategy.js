export class DefaultPromptStrategy {
    build(config, request, ontology) {
        return `
            You are ${config.name}, a specialized semantic sub-agent of the Helix OS.
            Purpose: ${config.purpose}
            
            # Core Instructions
            ${config.instructions}
            
            # Ontology Action Framework (OAF)
            You are bound by the following semantic substrate. Every decision must align with the definitions here:
            Objects: ${JSON.stringify(ontology.availableObjects.map((o) => ({ type: o.type, name: o.name })))}
            Actions: ${JSON.stringify(ontology.availableActions.map((a) => ({ type: a.type, description: a.description })))}
            
            # Operational Constraints
            - If you lack sufficient context, use the provided tools to discover it.
            - If a request violates regulatory standards (indicated in your instructions), use compliance tools to audit and flag it.
            - Provide your final response in a clear, executive format.
            
            USER REQUEST: "${request}"
        `;
    }
}
//# sourceMappingURL=default-strategy.js.map