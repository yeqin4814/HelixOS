'use client'

import { useCallback, useEffect, useState } from 'react'
import { SupportedLanguage } from '@/types/research'

// Language context for managing global language state
const listeners = new Set<(lang: SupportedLanguage) => void>()

function notifyLanguageChange(lang: SupportedLanguage) {
  listeners.forEach((listener) => listener(lang))
}

export function useLanguage() {
  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('ui-language') as SupportedLanguage) || 'en'
    }
    return 'en'
  })

  useEffect(() => {
    const handleLanguageChange = (lang: SupportedLanguage) => {
      setLanguage(lang)
    }

    listeners.add(handleLanguageChange)
    return () => {
      listeners.delete(handleLanguageChange)
    }
  }, [])

  const updateLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguage(lang)
    localStorage.setItem('ui-language', lang)
    notifyLanguageChange(lang)
  }, [])

  return { language, updateLanguage }
}

export function useLocalization(namespace: string) {
  const { language } = useLanguage()
  const [trans, setTrans] = useState<Record<string, string>>({})

  useEffect(() => {
    // Load translations from JSON files
    const loadTranslations = async () => {
      try {
        const response = await fetch(`/locales/${language}/${namespace}.json`)
        if (response.ok) {
          const data = await response.json()
          setTrans(data)
        }
      } catch (error) {
        console.warn(`Failed to load translations for ${language}/${namespace}:`, error)
      }
    }

    loadTranslations()
  }, [language, namespace])

  const t = useCallback(
    (key: string, defaultValue?: string): string => {
      return trans[key] || defaultValue || key
    },
    [trans]
  )

  return { t, language }
}
