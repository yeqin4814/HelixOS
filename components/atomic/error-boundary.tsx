"use client"

import React, { Component, ErrorInfo, ReactNode } from "react"
import { AlertCircle, RotateCcw } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  className?: string
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false
  }

  public static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error in ErrorBoundary:", error, errorInfo)
  }

  public resetError = () => {
    this.setState({ hasError: false })
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className={cn(
          "flex flex-col items-center justify-center p-8 rounded-3xl border border-destructive/20 bg-destructive/5 text-center space-y-4",
          this.props.className
        )}>
          <div className="p-3 rounded-full bg-destructive/10">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">Something went wrong</h3>
            <p className="text-sm text-muted-foreground max-w-[250px]">
              A module error occurred. This doesn't affect the rest of the application.
            </p>
          </div>
          <Button 
            onClick={this.resetError}
            variant="outline" 
            size="sm"
            className="mt-2"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Try again
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
