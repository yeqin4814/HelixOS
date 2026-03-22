import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ActivityType = 'info' | 'success' | 'warning' | 'error' | 'agent'

export interface ActivityEvent {
  id: string
  title: string
  description?: string
  type: ActivityType
  timestamp: string
  metadata?: any
}

interface ActivityStore {
  activities: ActivityEvent[]
  isOpen: boolean
  
  // Actions
  addActivity: (activity: Omit<ActivityEvent, 'id' | 'timestamp'>) => void
  removeActivity: (id: string) => void
  clearActivities: () => void
  setIsOpen: (isOpen: boolean) => void
}

export const useActivityStore = create<ActivityStore>()(
  persist(
    (set) => ({
      activities: [],
      isOpen: false,

      addActivity: (activity) => set((state) => ({
        activities: [
          {
            ...activity,
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString()
          },
          ...state.activities
        ].slice(0, 50) // Keep last 50
      })),

      removeActivity: (id) => set((state) => ({
        activities: state.activities.filter((a) => a.id !== id)
      })),

      clearActivities: () => set({ activities: [] }),
      
      setIsOpen: (isOpen) => set({ isOpen })
    }),
    {
      name: 'helix-activity-storage'
    }
  )
)
