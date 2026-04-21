"use client"

import React from "react"

interface SynthesisErrorBoundaryProps {
  children: React.ReactNode
  fallbackMessage?: string
}

interface SynthesisErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class SynthesisErrorBoundary extends React.Component<
  SynthesisErrorBoundaryProps,
  SynthesisErrorBoundaryState
> {
  constructor(props: SynthesisErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): SynthesisErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[SynthesisErrorBoundary]", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-black uppercase tracking-widest text-destructive">
              Synthesis Engine Error
            </h4>
            <p className="text-xs text-muted-foreground max-w-xs">
              {this.props.fallbackMessage ||
                "The intelligence module encountered an unexpected error. Please reload the page."}
            </p>
          </div>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-6 py-2 rounded-xl bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20 hover:bg-primary/20 transition-colors"
          >
            Retry
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
