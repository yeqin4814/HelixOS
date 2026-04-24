import { logger } from "@/packages/core/agents/src/voltagent-config";
import { regulatoryReportingAgent } from "@/packages/core/agents/src/evidence-agents";
/**
 * Risk Evaluator Node: Determines the depth of IRB review required.
 * Based on 45 CFR 46 Minimal Risk guidelines.
 */
export async function riskEvaluatorNode(state) {
    const { draft_content, studyType, methodology, pico } = state;
    if (!draft_content)
        return { status: 'reviewing' };
    logger.info(`[RiskEvaluatorNode] Evaluating ethical risk...`);
    const prompt = `
    Conduct an Ethical Risk Assessment for this clinical research protocol.
    
    Protocol Draft:
    ${draft_content.substring(0, 3000)}
    
    Dimensions to consider:
    - Study Type: ${studyType}
    - Methodology: ${methodology}
    - Population Involved: ${pico === null || pico === void 0 ? void 0 : pico.population}
    
    Federal Guidance (45 CFR 46):
    - Exempt (Category 1-8): Minimal risk, non-invasive, anonymous data.
    - Expedited: Minimal risk, non-invasive but identifying (Category 1-9).
    - Full Board: Greater than minimal risk, invasive, or vulnerable populations (e.g., children, prisoners).
    
    Respond in JSON format:
    {
      "irbReviewLevel": "exempt" | "expedited" | "full_board",
      "riskScore": number (0-100),
      "rationale": "Detail the findings around invasiveness, population risk, and data sensitivity."
    }
  `;
    try {
        const result = await regulatoryReportingAgent.generateText(prompt);
        const jsonMatch = result.text.match(/\{[\s\S]*\}/);
        const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { irbReviewLevel: 'expedited' };
        return {
            irbReviewLevel: data.irbReviewLevel,
            methodsLog: [{
                    id: crypto.randomUUID(),
                    agent: 'Ethics Board Agent',
                    action: 'Protocol Risk Profiling',
                    detail: `Suggested IRB Level: ${data.irbReviewLevel} (Risk Score: ${data.riskScore}). Rationale: ${data.rationale}`,
                    timestamp: new Date().toLocaleTimeString(),
                    type: 'governance'
                }],
            status: 'reviewing'
        };
    }
    catch (e) {
        logger.error(`[RiskEvaluatorNode] Error: ${e}`);
        return { status: 'reviewing' };
    }
}
//# sourceMappingURL=risk-evaluator-node.js.map