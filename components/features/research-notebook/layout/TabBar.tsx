'use client'

import React from 'react'

interface TabBarProps {
  activeTab: string
  onTabChange: (tab: 'discover' | 'review' | 'synthesize') => void
}

type TabId = 'discover' | 'review' | 'synthesize'

const TabBar = ({ activeTab, onTabChange }: TabBarProps) => {
  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'discover', label: 'Discover' },
    { id: 'review', label: 'Review' },
    { id: 'synthesize', label: 'Synthesize' },
  ]

  return (
    <div
      data-testid="tab-bar"
      role="tablist"
      className="flex h-12 items-center px-6 bg-background/60 backdrop-blur-sm border-b border-border/50"
    >
      {tabs.map((tab) => (
        <div key={tab.id} className="relative">
          <button
            role="tab"
            onClick={() => onTabChange(tab.id)}
            className={`text-sm font-semibold px-4 py-2 cursor-pointer transition-colors focus:outline-none focus:ring-2 ${
              activeTab === tab.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
            aria-selected={activeTab === tab.id}
            data-testid={`tab-${tab.id}`}
          >
            {tab.label}
          </button>
          {/* Underline indicator */}
          <div
            data-testid={`tab-underline-${tab.id}`}
            className={`absolute bottom-0 left-0 right-0 h-0.5 bg-primary transition-opacity ${
              activeTab === tab.id ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      ))}
    </div>
  )
}

export default TabBar
