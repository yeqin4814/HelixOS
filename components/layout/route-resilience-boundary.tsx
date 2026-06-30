"use client"

import React from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/atomic/button";

type RouteResilienceBoundaryProps = {
  routeKey: string;
  routeFallbackTitle: string;
  routeFallbackDescription: string;
  children: React.ReactNode;
};

type RouteResilienceErrorBoundaryState = {
  hasError: boolean;
};

class RouteResilienceErrorBoundary extends React.Component<
  {
    routeFallbackTitle: string;
    routeFallbackDescription: string;
    children: React.ReactNode;
  },
  RouteResilienceErrorBoundaryState
> {
  state: RouteResilienceErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RouteResilienceErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full items-center justify-center bg-background/60 p-6">
          <div className="max-w-xl rounded-2xl border border-border/60 bg-card/95 p-8 shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Route Resilience
            </p>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground">
              {this.props.routeFallbackTitle} is running in safe mode
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {this.props.routeFallbackDescription}
            </p>
            <Button
              className="mt-6"
              onClick={() => window.location.reload()}
            >
              Reload route
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function RouteResilienceProbe({ routeKey }: { routeKey: string }) {
  const searchParams = useSearchParams();

  if (searchParams.get("routeResilienceFail") === routeKey) {
    throw new Error(`Route resilience probe triggered for ${routeKey}`);
  }

  return null;
}

export function RouteResilienceBoundary({
  routeKey,
  routeFallbackTitle,
  routeFallbackDescription,
  children,
}: RouteResilienceBoundaryProps) {
  return (
    <RouteResilienceErrorBoundary
      routeFallbackTitle={routeFallbackTitle}
      routeFallbackDescription={routeFallbackDescription}
    >
      <RouteResilienceProbe routeKey={routeKey} />
      {children}
    </RouteResilienceErrorBoundary>
  );
}
