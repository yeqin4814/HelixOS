import { PersonaGuard } from "@/components/layout/persona-guard"

export default function ResearchLabLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <PersonaGuard requiredRole="scientist">
      {children}
    </PersonaGuard>
  )
}
