'use client'

import { useState } from 'react'
import { useLanguage, useLocalization } from '@/lib/hooks/useLocalization'
import { LANGUAGE_NAMES, type SupportedLanguage } from '@/types/research'

export function LanguageSelector() {
  const { language, updateLanguage } = useLanguage()
  const { t } = useLocalization('common')
  const [searchLanguage, setSearchLanguage] = useState<SupportedLanguage>('en')

  return (
    <div className="flex gap-4 p-3 border-b border-gray-200 bg-white">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">{t('uiLanguage', 'UI Language')}:</label>
        <select
          value={language}
          onChange={(e) => updateLanguage(e.target.value as SupportedLanguage)}
          className="px-3 py-1 border border-gray-300 rounded text-sm bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">{t('searchLanguage', 'Search Language')}:</label>
        <select
          value={searchLanguage}
          onChange={(e) => setSearchLanguage(e.target.value as SupportedLanguage)}
          className="px-3 py-1 border border-gray-300 rounded text-sm bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
