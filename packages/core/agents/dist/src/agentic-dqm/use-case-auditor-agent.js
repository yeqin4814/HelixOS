import { generateText } from "ai";
import { reasoningModel, defaultModel } from "../voltagent-config";
/**
 * The Use-Case Auditor: Fit-for-Purpose Assessment
 * Responsibilities:
 * 1. Evaluate if data is "Good Enough" for a specific intent
 * 2. Detect Contextual Quality failures (e.g. Bias, Latency)
 * 3. Issue a Verdict (Fit/Unfit)
 */
export async function runFitForPurposeCheck(intent, assetProfile) {
    var _a, _b;
    // We utilize the Reasoning Model if available for complex judgment
    const model = reasoningModel || defaultModel;
    const safeAssetProfile = Object.assign(Object.assign({}, assetProfile), { columns: (_a = assetProfile.columns) === null || _a === void 0 ? void 0 : _a.slice(0, 50), sampleData: (_b = assetProfile.sampleData) === null || _b === void 0 ? void 0 : _b.slice(0, 5), metadata: Object.assign(Object.assign({}, assetProfile.metadata), { stats: undefined }) });
    const prompt = `
    You are The Use-Case Auditor, a strict Data Governance Judge.
    Your job is to determine if a data asset is "Fit for Purpose" for a specific user intent.
    Quality is relative. What is good for reporting might be bad for ML.

    User Intent: "${intent}"

    Data Asset Profile (Truncated):
    ${JSON.stringify(safeAssetProfile, null, 2)}

    Evaluate:
    1. Timeliness: Is the data fresh enough for this intent?
    2. Completeness: Are critical columns for this intent populated?
    3. Bias: Is the data representative?
    4. Granularity: Is the grain correct?

    Return a JSON object with:
    - verdict: 'FIT' | 'CONDITIONAL' | 'UNFIT'
    - score: number (0-100)
    - reasoning: string[] (Explain WHY it matches or fails the intent)
    - risks: string[] (Specific risks like "Model Drift", "Bias")
    - recommendation: string (Advise the user)
    `;
    try {
        const { text } = await generateText({
            model: model,
            prompt: prompt,
            system: "You are a critical auditor. Be skeptical. Return ONLY valid JSON.",
            temperature: 0.2
        });
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    }
    catch (error) {
        console.error("Use-Case Auditor Error:", error);
        return {
            verdict: 'UNFIT',
            score: 0,
            reasoning: ["Agent execution failed."],
            risks: ["System Error"],
            recommendation: "Do not use until system is restored."
        };
    }
}
//# sourceMappingURL=use-case-auditor-agent.js.map