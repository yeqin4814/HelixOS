import { generateText } from "ai";

const toText = (response: unknown): string => {
    if (typeof response === "string") return response;
    if (response && typeof response === "object" && "text" in response) {
        const text = (response as { text?: unknown }).text;
        if (typeof text === "string") return text;
    }
    return "";
};

export async function invokeModelPrompt(model: unknown, prompt: string): Promise<string> {
    const candidate = model as {
        call?: (args: { prompt: string }) => Promise<unknown>;
        generateText?: (args: unknown) => Promise<unknown>;
    };

    if (typeof candidate?.call === "function") {
        const response = await candidate.call({ prompt });
        return toText(response);
    }

    if (typeof candidate?.generateText === "function") {
        try {
            const response = await candidate.generateText(prompt);
            return toText(response);
        } catch {
            const response = await candidate.generateText({ prompt });
            return toText(response);
        }
    }

    const response = await generateText({ model: model as any, prompt });
    return toText(response);
}
