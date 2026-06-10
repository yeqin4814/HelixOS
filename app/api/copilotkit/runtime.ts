import { EventType, type AgentCapabilities } from "@ag-ui/core"
import {
  AbstractAgent,
  HttpAgent,
  type BaseEvent,
  type RunAgentInput,
} from "@ag-ui/client"
import type { NonEmptyRecord } from "@copilotkit/shared"
import {
  type AgentsConfig,
  CopilotRuntime,
  ExperimentalEmptyAdapter,
} from "@copilotkit/runtime"
import { Observable } from "rxjs"

class LocalFallbackAgent extends AbstractAgent {
  constructor(
    private readonly fallbackAgentId: string,
    description: string,
  ) {
    super({ agentId: fallbackAgentId, description })
  }

  async getCapabilities(): Promise<AgentCapabilities> {
    return {
      identity: {
        name: this.fallbackAgentId,
        description: this.description,
        type: "local-fallback",
      },
      transport: {
        streaming: true,
      },
      output: {
        supportedMimeTypes: ["text/plain"],
      },
      state: {
        persistentState: false,
      },
      humanInTheLoop: {
        supported: true,
        approvals: true,
      },
    }
  }

  run(input: RunAgentInput): Observable<BaseEvent> {
    const messageId = crypto.randomUUID()
    const responseText = [
      `The ${this.fallbackAgentId} backend is not configured in local development.`,
      "Set the corresponding *_AGENT_URL environment variable to connect CopilotKit to a live AG-UI agent service.",
    ].join(" ")

    return new Observable<BaseEvent>((subscriber) => {
      subscriber.next({
        type: EventType.RUN_STARTED,
        threadId: input.threadId,
        runId: input.runId,
        ...(input.parentRunId ? { parentRunId: input.parentRunId } : {}),
      })
      subscriber.next({
        type: EventType.TEXT_MESSAGE_START,
        messageId,
        role: "assistant",
      })
      subscriber.next({
        type: EventType.TEXT_MESSAGE_CONTENT,
        messageId,
        delta: responseText,
      })
      subscriber.next({
        type: EventType.TEXT_MESSAGE_END,
        messageId,
      })
      subscriber.next({
        type: EventType.RUN_FINISHED,
        threadId: input.threadId,
        runId: input.runId,
      })
      subscriber.complete()
    })
  }

  clone() {
    return new LocalFallbackAgent(this.fallbackAgentId, this.description)
  }
}

type RuntimeAgent = InstanceType<typeof HttpAgent> | LocalFallbackAgent
type NonEmptyRuntimeAgentRegistry = NonEmptyRecord<Record<string, AbstractAgent>>

function createLocalFallbackAgent(agentId: string, description: string) {
  return new LocalFallbackAgent(agentId, description)
}

function ensureNonEmptyAgents(
  registry: Record<string, RuntimeAgent>,
): NonEmptyRuntimeAgentRegistry {
  if (Object.keys(registry).length === 0) {
    throw new Error(
      "CopilotKit runtime requires at least one configured agent. Set one of SIGNAL_FEED_AGENT_URL, SAFETY_AGENT_URL, JARVIS_AGENT_URL, or PROTOCOL_ENGINE_AGENT_URL.",
    )
  }

  return registry as NonEmptyRuntimeAgentRegistry
}

export function buildAgents(): AgentsConfig {
  const registry: Record<string, RuntimeAgent> = {}

  if (process.env.SIGNAL_FEED_AGENT_URL) {
    registry["signal-feed"] = new HttpAgent({
      url: process.env.SIGNAL_FEED_AGENT_URL,
    })
  }

  if (process.env.SAFETY_AGENT_URL) {
    registry["safety-agent"] = new HttpAgent({
      url: process.env.SAFETY_AGENT_URL,
    })
  }

  if (process.env.JARVIS_AGENT_URL) {
    registry["jarvis"] = new HttpAgent({
      url: process.env.JARVIS_AGENT_URL,
    })
  }

  if (process.env.PROTOCOL_ENGINE_AGENT_URL) {
    registry["protocol-engine"] = new HttpAgent({
      url: process.env.PROTOCOL_ENGINE_AGENT_URL,
    })
  }

  if (Object.keys(registry).length === 0 && process.env.NODE_ENV !== "production") {
    registry.default = createLocalFallbackAgent(
      "default",
      "Local development fallback agent for CopilotKit runtime discovery.",
    )
    registry["safety-agent"] = createLocalFallbackAgent(
      "safety-agent",
      "Local development fallback agent for the Safety workspace.",
    )
  }

  return ensureNonEmptyAgents(registry)
}

let _runtime: CopilotRuntime | null = null
export function getRuntime(): CopilotRuntime {
  if (!_runtime) {
    _runtime = new CopilotRuntime({ agents: buildAgents() })
  }
  return _runtime
}

export const serviceAdapter = new ExperimentalEmptyAdapter()