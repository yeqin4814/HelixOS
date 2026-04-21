"use client"

import AuthoringCanvas from "@/components/features/protocol-engine/authoring-canvas"

export default function ProtocolEngineCanvasPage() {
  return (
    <div className="h-[calc(100vh-10rem)] overflow-hidden">
      <AuthoringCanvas />
    </div>
  )
}
