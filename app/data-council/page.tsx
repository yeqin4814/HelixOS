import { redirect } from "next/navigation"

interface LegacyDataCouncilPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export default async function LegacyDataCouncilPage({
  searchParams,
}: LegacyDataCouncilPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {}
  const query = new URLSearchParams()

  Object.entries(resolvedSearchParams).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((entry) => {
        if (entry != null) query.append(key, String(entry))
      })
      return
    }

    if (value != null) query.set(key, String(value))
  })

  const queryString = query.toString()
  redirect(queryString ? `/data-strategy?${queryString}` : "/data-strategy")
}
