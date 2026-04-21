"use client"

import React, { useEffect, useRef, useState } from "react"
import mermaid from "mermaid"

mermaid.initialize({
  startOnLoad: true,
  theme: 'base',
  themeVariables: {
    primaryColor: '#0460a9',
    primaryTextColor: '#fff',
    primaryBorderColor: '#0460a9',
    lineColor: '#0460a9',
    secondaryColor: '#f8fafc',
    tertiaryColor: '#fff',
    darkMode: false, // Default will be handled by base theme
  },
  securityLevel: 'loose',
})

interface MermaidProps {
  chart: string
}

export const Mermaid = ({ chart }: MermaidProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState<string>("")

  useEffect(() => {
    if (ref.current && chart) {
      mermaid.render(`mermaid-${Math.random().toString(36).substr(2, 9)}`, chart)
        .then(({ svg }) => {
          setSvg(svg)
        })
        .catch((error) => {
          console.error("Mermaid error:", error)
        })
    }
  }, [chart])

  return (
    <div 
      ref={ref} 
      className="flex justify-center my-6 p-4 bg-muted/20 rounded-2xl border border-border/40 overflow-x-auto no-scrollbar"
      dangerouslySetInnerHTML={{ __html: svg }} 
    />
  )
}
