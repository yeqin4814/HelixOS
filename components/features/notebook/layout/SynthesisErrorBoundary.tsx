"use client"

import React, { Component, ErrorInfo, ReactNode } from "react"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/atomic/button"

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class SynthesisErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Synthesis Error:", error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
          <AlertCircle className="w-12 h-12 text-slate-300 mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Synthesis Surface Interrupted</h2>
          <p className="text-slate-500 max-w-md mx-auto mb-6">
            The Wiki reasoning engine encountered a structural anomaly. Your research data is safe, but the visualization requires a reset.
          </p>
          <Button 
            onClick={() => this.setState({ hasError: false })}
            variant="outline"
          >
            Reset Ingestor
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
