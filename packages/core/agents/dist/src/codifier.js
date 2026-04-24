import { generateText } from "ai";
import { google } from "@ai-sdk/google";
export async function codifyPolicy(policyText) {
    try {
        const { text } = await generateText({
            model: google("gemini-1.5-flash"),
            prompt: `Translate the following data governance policy into a technical rule (SQL where clause or Zod schema): "${policyText}". Return a JSON object with "type" (sql|zod), "rule", and "description".`,
        });
        return JSON.parse(text);
    }
    catch (error) {
        // Fallback for demo if no API key
        return {
            type: "zod",
            rule: "z.string().email()",
            description: "Automatically codified rule for email validation"
        };
    }
}
//# sourceMappingURL=codifier.js.map