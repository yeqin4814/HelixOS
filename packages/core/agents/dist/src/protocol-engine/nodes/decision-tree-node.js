import { logger } from "@/packages/core/agents/src/voltagent-config";
import { studyDesignAgent } from "@/packages/core/agents/src/evidence-agents";
/**
 * Node: Decision Tree Agent
 * Responsibility: Guides the user or autonomously selects the protocol type
 * based on the provided research decision tree.
 */
export async function decisionTreeNode(state) {
    const { draft, studyType, methodology } = state;
    if (!draft)
        return { status: 'planning' };
    logger.info(`[DecisionTreeNode] Guiding protocol selection based on decision tree...`);
    const prompt = `
    You are a Research Protocol Architect. Guide the selection of the Protocol Type and Methodology
    based on the following institutional and regulatory decision tree:

    1. Is the data already available?
       - Yes: Secondary Research (Systematic Review, Meta-Analysis, Scoping Review, Retrospective Chart Review)
       - No: Primary Research (Experimental/Interventional, Observational)

    2. For Secondary Research:
       - Summarizing specific effect with statistical pooling? -> Meta-Analysis
       - Summarizing specific effect without pooling? -> Systematic Review
       - Mapping a broad field/identifying gaps? -> Scoping Review
       - Analyzing medical charts? -> Retrospective Chart Review

    3. For Primary Research:
       - Manipulating an independent variable or assigning intervention? -> Interventional
         - Investigating drug/device (Phase 1-4)? -> Clinical Trial
       - Observation only (No assignment)? -> Observational

    4. For Observational Studies:
       - Following a group over time? -> Cohort Study
       - Comparing cases with condition to controls without? -> Case-Control Study
       - Snapshot of population at one point in time? -> Cross-Sectional Study
       - Collecting opinions/behaviors via tools? -> Survey/Questionnaire Protocol

    Analyze the following draft and determine the most appropriate classification:
    
    Draft Preview:
    ${draft.substring(0, 3000)}
    
    Respond in JSON format:
    {
      "studyType": "interventional" | "observational" | "qualitative" | "diagnostic" | "systematic_review" | "registry",
      "methodology": "RCT" | "Cohort" | "Case-Control" | "Cross-Sectional" | "Focus-Group" | "Meta-Analysis" | "Systematic Review" | "Scoping Review" | "Retrospective Chart Review" | "Survey/Questionnaire",
      "rationale": "Detailed explanation following the decision tree paths taken.",
      "guidance": "Brief message for the human user explaining why this path was selected."
    }
  `;
    try {
        const result = await studyDesignAgent.generateText(prompt);
        const jsonMatch = result.text.match(/\{[\s\S]*\}/);
        const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { studyType: 'interventional', methodology: 'RCT' };
        // Map expanded methodologies to base types if needed, or keep for UI display
        // Note: ProtocolState methodology type might need update if we want strict union
        return {
            studyType: data.studyType,
            methodology: data.methodology,
            methodsLog: [{
                    id: crypto.randomUUID(),
                    agent: 'Protocol Architect',
                    action: 'Decision Tree Logic Routing',
                    detail: `${data.rationale}. Guidance: ${data.guidance}`,
                    timestamp: new Date().toLocaleTimeString(),
                    type: 'thought'
                }],
            status: 'planning'
        };
    }
    catch (e) {
        logger.error(`[DecisionTreeNode] Error: ${e}`);
        return { status: 'planning' };
    }
}
//# sourceMappingURL=decision-tree-node.js.map