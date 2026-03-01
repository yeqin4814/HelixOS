import { generateText, LanguageModel } from "ai";

const toText = (response: unknown): string => {
    if (typeof response === "string") return response;
    if (response && typeof response === "object" && "text" in response) {
        const text = (response as { text?: unknown }).text;
        if (typeof text === "string") return text;
    }
    return "";
};

interface ModelAdapter {
    supports(model: unknown): boolean;
    invoke(model: unknown, prompt: string): Promise<string>;
}

const customCallAdapter: ModelAdapter = {
    supports: (model: any) => typeof model?.call === "function",
    invoke: async (model: any, prompt: string) => {
        const response = await model.call({ prompt });
        return toText(response);
    }
};

const customGenerateTextAdapter: ModelAdapter = {
    supports: (model: any) => typeof model?.generateText === "function",
    invoke: async (model: any, prompt: string) => {
        try {
            const response = await model.generateText(prompt);
            return toText(response);
        } catch {
            const response = await model.generateText({ prompt });
            return toText(response);
        }
    }
};

const vercelAIAdapter: ModelAdapter = {
    supports: () => true, // Fallback adapter
    invoke: async (model: any, prompt: string) => {
        const response = await generateText({ model: model as LanguageModel, prompt });
        return toText(response);
    }
};

const adapters = [customCallAdapter, customGenerateTextAdapter, vercelAIAdapter];

export async function invokeModelPrompt(model: unknown, prompt: string): Promise<string> {
    for (const adapter of adapters) {
        if (adapter.supports(model)) {
            return adapter.invoke(model, prompt);
        }
    }
    throw new Error("No suitable model adapter found");
}
