import { logger } from "@/packages/core/agents/src/voltagent-config";
/**
 * Node 5: Validator
 * Responsibility: Enforce regulatory standards (FDA/EMA) and internal template compliance.
 * Provides a quality score and decides if refinement is needed.
 */
export async function validatorNode(state, regulatoryAgent) {
    logger.info(`[VALIDATOR] Checking regulatory compliance/standards...`);
    const prompt = `Validate this clinical protocol draft against FDA/EMA standards and internal protocol templates:
  Protocol Content: ${state.draft_content}
  
  Previous Audit Notes: ${state.audit_notes.join('\n')}
  
  Provide:
  1. A Compliance/Quality Score (0-100).
  2. Final improvement instructions if the score is below 90.
  3. If refinement is needed, explain exactly why.
  
  Format your response as a JSON snippet:
  {
    "score": 85,
    "instructions": "Refactor population section to include...",
    "needsRefinement": true
  }`;
    const result = await regulatoryAgent.generateText(prompt);
    try {
        // Basic extraction - in a real scenario we'd use Structured Output/Zod
        const jsonMatch = result.text.match(/\{[\s\S]*\}/);
        const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { score: 80, needsRefinement: false };
        return {
            qualityScore: data.score,
            audit_notes: [`[VALIDATION] Score: ${data.score}. ${data.instructions || ''}`],
            methodsLog: [{
                    id: crypto.randomUUID(),
                    agent: 'Validator Agent',
                    action: 'Regulatory Policy Enforcement',
                    detail: `Protocol scored ${data.score}/100. Refinement ${data.needsRefinement ? 'REQUESTED' : 'NOT REQUIRED'}.`,
                    timestamp: new Date().toLocaleTimeString(),
                    type: data.needsRefinement ? 'error' : 'result',
                    source: 'FDA/EMA Guidelines'
                }],
            status: data.needsRefinement ? 'refining' : 'completed',
            refinementCount: state.refinementCount + (data.needsRefinement ? 1 : 0)
        };
    }
    catch (e) {
        logger.error(`Failed to parse validator output: ${e}`);
        return {
            qualityScore: 70,
            status: 'completed'
        };
    }
}
//# sourceMappingURL=validator-node.js.map