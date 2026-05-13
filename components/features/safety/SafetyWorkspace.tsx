// Re-export from the decomposed layout component.
// This barrel preserves the existing import path used by app/safety/page.tsx.
"use client"

import { CopilotKit } from "@copilotkit/react-core/v2"
import { SafetyTabWorkspace } from "./layout/SafetyTabWorkspace"

/**
 * SafetyWorkspace wraps the tab workspace with CopilotKitProvider
 * to enable real-time agent streaming and shared state synchronization.
 * The provider enables useAgent hooks and CopilotKit communication layer
 * for the Safety module's agent-driven workflow.
 */
export function SafetyWorkspace() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" enableInspector={false}>
      <SafetyTabWorkspace />
    </CopilotKit>
  )
}
