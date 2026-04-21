"use server"

import { generateQualityResponse } from "@/packages/core/agents/src/quality-agent"
import { ModelMessage as CoreMessage } from "ai"

export async function chatWithQualityAgent(messages: CoreMessage[]) {
    return await generateQualityResponse(messages)
}
