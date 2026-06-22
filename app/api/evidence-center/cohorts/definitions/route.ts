import { NextResponse } from "next/server"
import { z } from "zod"

import { requireAuthenticated } from "@/lib/api/route-security"
import { resolveWorkspaceIdFromAuthUser } from "@/lib/api/workspace-resolution"
import {
  createCohortDefinitionDraft,
  ensureDemoCohortDefinitionSeeds,
  listCohortDefinitions,
} from "@/lib/server/cohort-library-intent"

const USER_FACING_SLO_TIER = "critical"

function withSloTier(response: NextResponse): NextResponse {
  response.headers.set("X-SLO-Tier", USER_FACING_SLO_TIER)
  return response
}

const createSchema = z.object({
  name: z.string().min(1),
  category: z.string().optional().default("General"),
  description: z.string().optional(),
  tags: z.array(z.string().min(1)).optional().default([]),
  manualExclusions: z.array(z.string().min(1)).optional().default([]),
  criteria: z
    .array(
      z.object({
        label: z.string().min(1),
        class: z.enum(["inclusion", "exclusion"]),
        domain: z.string().min(1),
        operator: z.string().min(1),
        value: z.string().min(1),
      })
    )
    .optional()
    .default([]),
})

export async function POST(request: Request) {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) return withSloTier(auth.response)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return withSloTier(NextResponse.json({ error: "Invalid request payload" }, { status: 400 }))
  }

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return withSloTier(NextResponse.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      { status: 400 }
    ))
  }

  const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {})
  const createdBy = String(auth.user?.id || "helix-user")

  const created = await createCohortDefinitionDraft({
    workspaceId,
    createdBy,
    ...parsed.data,
  })

  return withSloTier(NextResponse.json({ success: true, data: created }, { status: 201 }))
}

export async function GET(request: Request) {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) return withSloTier(auth.response)

  const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {})
  const { searchParams } = new URL(request.url)

  const limitRaw = Number(searchParams.get("limit") || "25")
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 200) : 25

  const includeDemoSeed = ["1", "true", "yes"].includes(
    String(searchParams.get("includeDemoSeed") || "").toLowerCase()
  )

  if (includeDemoSeed) {
    await ensureDemoCohortDefinitionSeeds(workspaceId)
  }

  const definitions = await listCohortDefinitions({ workspaceId, limit })

  return withSloTier(NextResponse.json({ success: true, data: definitions }))
}
