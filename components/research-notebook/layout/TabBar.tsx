'use client'

import React from 'react'

interface TabBarProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export default function TabBar({ activeTab, onTabChange }: TabBarProps) {
  const tabs = [
    { id: 'discover', label: 'Discover' },
    { id: 'review', label: 'Review' },
    { id: 'synthesize', label: 'Synthesize' },
  ]

  return (
    <div className="flex gap-0 border-b border-border/50" data-testid="tab-bar">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${
            activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'
          }`}
          data-testid={`tab-${tab.id}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
