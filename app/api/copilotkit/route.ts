/**
 * CopilotKit Runtime Endpoint
 *
 * POST /api/copilotkit — AG-UI-compatible agent router.
 *
 * This is the single entry point for all CopilotKit agent communication.
 * It routes requests to named AG-UI-compatible agent backends, enforces
 * HelixOS auth, and provides AG-UI middleware (logging, guardrails).
 *
 * Registered agents:
 *   "signal-feed"      → Insight Center live signal stream (Phase IC-05)
 *   "safety-agent"     → Safety workspace AI (pharmacovigilance)
 *   "jarvis"           → JARVIS CDO assistant (Phase IC-06)
 *   "protocol-engine"  → Protocol intelligence orchestration (Phase IC-08)
 *
 * To add a new agent:
 *   1. Add it to the `agents` map below with its backend URL env var.
 *   2. Use `useAgent({ agentId: "your-agent-id" })` on the frontend.
 *   3. Backend must emit AG-UI-compatible SSE event streams.
 *
 * @see docs/copilotkit-evaluation.md
 * @see docs/ag-ui-evaluation.md
 */

import {
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime"
import { type NextRequest } from "next/server"

import { requireAuthenticated } from "@/lib/api/route-security"
import { getRuntime, serviceAdapter } from "./runtime"

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest): Promise<Response> {
  // Enforce HelixOS session auth before forwarding anything to agent backends.
  const authResult = await requireAuthenticated(req)
  if ("response" in authResult) return authResult.response

  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime: getRuntime(),
    serviceAdapter,
    endpoint: "/api/copilotkit",
  })

  return handleRequest(req)
}
