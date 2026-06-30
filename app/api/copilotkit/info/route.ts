import { type NextRequest, NextResponse } from "next/server"

import { requireAuthenticated } from "@/lib/api/route-security"
import { buildAgents } from "../runtime"

export async function GET(req: NextRequest): Promise<Response> {
  const authResult = await requireAuthenticated(req)
  if ("response" in authResult) return authResult.response

  const agents = buildAgents()
  const agentEntries = await Promise.all(
    Object.entries(agents).map(async ([name, agent]) => {
      let capabilities: unknown
      try {
        capabilities = agent.getCapabilities ? await agent.getCapabilities() : undefined
      } catch (error) {
        console.warn(
          `Failed to fetch capabilities for agent "${name}":`,
          error instanceof Error ? error.message : error,
        )
      }

      return [
        name,
        {
          name,
          description: agent.description,
          className: agent.constructor.name,
          ...(capabilities ? { capabilities } : {}),
        },
      ]
    }),
  )

  return NextResponse.json({
    version: "local-dev",
    agents: Object.fromEntries(agentEntries),
    audioFileTranscriptionEnabled: false,
    mode: "sse",
    a2uiEnabled: false,
    openGenerativeUIEnabled: false,
  })
}