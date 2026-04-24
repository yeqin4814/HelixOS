import { generateText } from "ai";
const toText = (response) => {
    if (typeof response === "string")
        return response;
    if (response && typeof response === "object" && "text" in response) {
        const text = response.text;
        if (typeof text === "string")
            return text;
    }
    return "";
};
const customCallAdapter = {
    supports: (model) => typeof (model === null || model === void 0 ? void 0 : model.call) === "function",
    invoke: async (model, prompt) => {
        const response = await model.call({ prompt });
        return toText(response);
    }
};
const customGenerateTextAdapter = {
    supports: (model) => typeof (model === null || model === void 0 ? void 0 : model.generateText) === "function",
    invoke: async (model, prompt) => {
        try {
            const response = await model.generateText(prompt);
            return toText(response);
        }
        catch (_a) {
            const response = await model.generateText({ prompt });
            return toText(response);
        }
    }
};
const vercelAIAdapter = {
    supports: () => true, // Fallback adapter
    invoke: async (model, prompt) => {
        const response = await generateText({ model: model, prompt });
        return toText(response);
    }
};
const adapters = [customCallAdapter, customGenerateTextAdapter, vercelAIAdapter];
export async function invokeModelPrompt(model, prompt) {
    for (const adapter of adapters) {
        if (adapter.supports(model)) {
            return adapter.invoke(model, prompt);
        }
    }
    throw new Error("No suitable model adapter found");
}
//# sourceMappingURL=model-invoke.js.map