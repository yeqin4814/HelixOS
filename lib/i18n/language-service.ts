import type { SupportedLanguage } from '@/types/research'
export type { SupportedLanguage }

const translationCache = new Map<string, string>()

export async function translateQuery(
  query: string,
  sourceLanguage: SupportedLanguage,
  targetLanguage: SupportedLanguage
): Promise<string> {
  // If same language, return as-is
  if (sourceLanguage === targetLanguage) return query

  // Check cache
  const cacheKey = `${sourceLanguage}->${targetLanguage}:${query}`
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!
  }

  try {
    // Call LLM for translation
    const response = await fetch('https://ollama.clinivisa.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemma-4:latest',
        messages: [
          {
            role: 'system',
            content: `Translate medical/scientific queries. Return ONLY the translated text, nothing else. Source language: ${sourceLanguage}, Target language: ${targetLanguage}`,
          },
          {
            role: 'user',
            content: query,
          },
        ],
      }),
    })

    if (!response.ok) throw new Error('Translation API failed')

    const data = await response.json()
    const translated = data.choices[0].message.content.trim()

    // Cache result
    translationCache.set(cacheKey, translated)
    return translated
  } catch (error) {
    console.error('Translation failed:', error)
    return query // Return original on error
  }
}

export function clearTranslationCache(): void {
  translationCache.clear()
}
