import { NextRequest, NextResponse } from "next/server";
import mammoth from "mammoth";
import { generateObject } from "ai";
import { z } from "zod";
import { defaultModel } from "@/lib/agents/voltagent-config";

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const buffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ buffer: Buffer.from(buffer) });
        const text = result.value;

        if (!text || text.trim().length === 0) {
            return NextResponse.json({ error: "Could not extract text from document" }, { status: 400 });
        }

        // Perform PICO extraction using LLM
        const { object } = await generateObject({
            model: defaultModel,
            schema: z.object({
                title: z.string().describe("The clinical study title"),
                description: z.string().describe("A brief summary of the protocol"),
                pico: z.object({
                    population: z.string().describe("The population/patient description"),
                    intervention: z.string().describe("The intervention being studied"),
                    comparison: z.string().describe("The comparison or control group"),
                    outcome: z.string().describe("The measured outcomes")
                })
            }),
            system: "You are an expert clinical research assistant specialized in protocol parsing. Extract the study title, a brief description, and the PICO (Population, Intervention, Comparison, Outcome) elements from the provided text. If an element is missing, provide a reasonable inference or leave it empty.",
            prompt: `Document Content:\n\n${text.substring(0, 10000)}` // Limit to first 10k chars for fast processing
        });

        return NextResponse.json(object);
    } catch (error: any) {
        console.error("[Protocol Upload API] Error:", error);
        return NextResponse.json({ error: error.message || "Failed to parse protocol document" }, { status: 500 });
    }
}
