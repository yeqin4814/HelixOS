import { afterEach, describe, expect, it, vi } from "vitest"
import { createDataCouncilClient } from "@/lib/agents/data-council/data-council-client"

async function drainStream(client: ReturnType<typeof createDataCouncilClient>) {
  for await (const _event of client.stream({ query: "test query" })) {
    // no-op
  }
}

describe("createDataCouncilClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("includes credentials when creating stream request", async () => {
    const fetchMock = vi.fn(async () =>
      new Response("data: {\"type\":\"meta\",\"conversationId\":\"dc-1\"}\n\n", {
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
      })
    )

    vi.stubGlobal("fetch", fetchMock)

    const client = createDataCouncilClient()
    await drainStream(client)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const firstCall = fetchMock.mock.calls[0] as unknown as [unknown, RequestInit | undefined]
    expect(firstCall[1]).toMatchObject({
      credentials: "include",
      method: "POST",
    })
  })

  it("surfaces server auth error details for 401/403", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ error: "Authentication required" }, { status: 401 })
      )
    )

    const client = createDataCouncilClient()

    await expect(drainStream(client)).rejects.toThrow("Authentication required")
  })

  it("falls back to status code message when server payload is not json", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("gateway timeout", {
          status: 504,
          headers: { "Content-Type": "text/plain" },
        })
      )
    )

    const client = createDataCouncilClient()

    await expect(drainStream(client)).rejects.toThrow("Data Strategy stream request failed: 504")
  })
})
