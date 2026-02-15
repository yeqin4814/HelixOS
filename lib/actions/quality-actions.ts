"use server"

import { generateQualityResponse } from "@/lib/agents/quality-agent"
import { ModelMessage as CoreMessage } from "ai"

export async function chatWithQualityAgent(messages: CoreMessage[]) {
    return await generateQualityResponse(messages)
}
