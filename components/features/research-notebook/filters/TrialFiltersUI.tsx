'use client'

import { useState } from 'react'
import { TrialFilters } from '@/types/research'

interface TrialFiltersUIProps {
  filters: TrialFilters
  onFiltersChange: (filters: TrialFilters) => void
  onApply: (filters: TrialFilters) => void
}

const PHASES = ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4', 'Not Applicable'] as const
const STATUSES = ['Recruiting', 'Completed', 'Withdrawn', 'Not yet recruiting'] as const
const STUDY_TYPES = ['Interventional', 'Observational', 'Expanded Access'] as const
const AGE_GROUPS = ['Adult', 'Child', 'Older Adult', 'All Ages'] as const
const GENDERS = ['All', 'Male', 'Female', 'Other'] as const

export function TrialFiltersUI({ filters, onFiltersChange, onApply }: TrialFiltersUIProps) {
  const handlePhaseToggle = (phase: string) => {
    const newPhases = filters.phases?.includes(phase as any) || false
      ? (filters.phases || []).filter((p) => p !== phase)
      : [...(filters.phases || []), phase as any]
    onFiltersChange({ ...filters, phases: newPhases.length > 0 ? newPhases : undefined })
  }

  const handleStatusToggle = (status: string) => {
    const newStatuses = filters.statuses?.includes(status as any) || false
      ? (filters.statuses || []).filter((s) => s !== status)
      : [...(filters.statuses || []), status as any]
    onFiltersChange({ ...filters, statuses: newStatuses.length > 0 ? newStatuses : undefined })
  }

  const handleStudyTypeToggle = (type: string) => {
    const newTypes = filters.studyTypes?.includes(type as any) || false
      ? (filters.studyTypes || []).filter((t) => t !== type)
      : [...(filters.studyTypes || []), type as any]
    onFiltersChange({ ...filters, studyTypes: newTypes.length > 0 ? newTypes : undefined })
  }

  const handleAgeGroupChange = (value: string) => {
    onFiltersChange({
      ...filters,
      ageGroup: value as any,
    })
  }

  const handleGenderChange = (value: string) => {
    onFiltersChange({
      ...filters,
      gender: value as any,
    })
  }

  const handleLocationChange = (value: string) => {
    onFiltersChange({
      ...filters,
      location: value,
    })
  }

  const handleSponsorChange = (value: string) => {
    onFiltersChange({
      ...filters,
      sponsor: value,
    })
  }

  const handleStartDateChange = (value: string) => {
    const start = value ? new Date(value) : undefined
    onFiltersChange({
      ...filters,
      dateRange: {
        start: start || new Date(),
        end: filters.dateRange?.end || new Date(),
      },
    })
  }

  const handleEndDateChange = (value: string) => {
    const end = value ? new Date(value) : undefined
    onFiltersChange({
      ...filters,
      dateRange: {
        start: filters.dateRange?.start || new Date(),
        end: end || new Date(),
      },
    })
  }

  const handleReset = () => {
    onFiltersChange({})
  }

  return (
    <div className="space-y-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
      {/* Phase selector */}
      <div>
        <label className="block font-medium mb-2 text-sm">Trial Phase</label>
        <div className="space-y-2">
          {PHASES.map((phase) => (
            <label key={phase} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.phases?.includes(phase) || false}
                onChange={() => handlePhaseToggle(phase)}
                className="w-4 h-4"
              />
              <span className="text-sm">{phase}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Status selector */}
      <div>
        <label className="block font-medium mb-2 text-sm">Trial Status</label>
        <div className="space-y-2">
          {STATUSES.map((status) => (
            <label key={status} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.statuses?.includes(status) || false}
                onChange={() => handleStatusToggle(status)}
                className="w-4 h-4"
              />
              <span className="text-sm">{status}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Study type selector */}
      <div>
        <label className="block font-medium mb-2 text-sm">Study Type</label>
        <div className="space-y-2">
          {STUDY_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.studyTypes?.includes(type) || false}
                onChange={() => handleStudyTypeToggle(type)}
                className="w-4 h-4"
              />
              <span className="text-sm">{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Age group selector */}
      <div>
        <label htmlFor="ageGroup" className="block font-medium mb-2 text-sm">
          Age Group
        </label>
        <select
          id="ageGroup"
          value={filters.ageGroup || 'All Ages'}
          onChange={(e) => handleAgeGroupChange(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded text-sm"
        >
          {AGE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
      </div>

      {/* Gender selector */}
      <div>
        <label className="block font-medium mb-2 text-sm">Gender</label>
        <div className="space-y-2">
          {GENDERS.map((gender) => (
            <label key={gender} className="flex items-center gap-2">
              <input
                type="radio"
                name="gender"
                value={gender}
                checked={filters.gender === gender || (!filters.gender && gender === 'All')}
                onChange={() => handleGenderChange(gender)}
                className="w-4 h-4"
              />
              <span className="text-sm">{gender}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Location filter */}
      <div>
        <label htmlFor="location" className="block font-medium mb-2 text-sm">
          Location (State/Country)
        </label>
        <input
          id="location"
          type="text"
          placeholder="e.g., CA or USA"
          value={filters.location || ''}
          onChange={(e) => handleLocationChange(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded text-sm"
        />
      </div>

      {/* Sponsor filter */}
      <div>
        <label htmlFor="sponsor" className="block font-medium mb-2 text-sm">
          Sponsor
        </label>
        <input
          id="sponsor"
          type="text"
          placeholder="e.g., NIH or Pfizer"
          value={filters.sponsor || ''}
          onChange={(e) => handleSponsorChange(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded text-sm"
        />
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="startDate" className="block font-medium mb-2 text-sm">
            Start Date
          </label>
          <input
            id="startDate"
            type="date"
            value={
              filters.dateRange?.start
                ? filters.dateRange.start.toISOString().split('T')[0]
                : ''
            }
            onChange={(e) => handleStartDateChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
          />
        </div>
        <div>
          <label htmlFor="endDate" className="block font-medium mb-2 text-sm">
            End Date
          </label>
          <input
            id="endDate"
            type="date"
            value={
              filters.dateRange?.end
                ? filters.dateRange.end.toISOString().split('T')[0]
                : ''
            }
            onChange={(e) => handleEndDateChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-4 border-t">
        <button
          onClick={handleReset}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm font-medium"
        >
          Reset
        </button>
        <button
          onClick={() => onApply(filters)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
        >
          Apply Filters
        </button>
      </div>
    </div>
  )
}
