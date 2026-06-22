import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";
import { resetOpenMetadataTokenCache } from "@/lib/openmetadata/client";

const { fetchMock } = vi.hoisted(() => ({
    fetchMock: vi.fn(),
}));

describe("GET /api/marketplace/metadata", () => {
    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
        process.env.OPENMETADATA_URL = "https://metadata.clinivisa.com";
        process.env.OPENMETADATA_ADMIN_EMAIL = "admin@example.com";
        process.env.OPENMETADATA_ADMIN_PASSWORD = "secret";
        resetOpenMetadataTokenCache();
    });

    it("returns a tunnel-specific 503 when OpenMetadata is behind a broken Cloudflare tunnel", async () => {
        fetchMock.mockResolvedValueOnce(
            new Response("<html><title>Cloudflare Tunnel error</title>Error 1033</html>", {
                status: 530,
                headers: { "Content-Type": "text/html" },
            })
        );

        const res = await GET(new Request("http://localhost/api/marketplace/metadata?path=dataProducts"));
        const body = await res.json();

        expect(res.status).toBe(503);
        expect(body.code).toBe("OM_TUNNEL_UNAVAILABLE");
        expect(body.diagnosis).toContain("tunnel");
        expect(fetchMock).toHaveBeenCalledWith(
            "https://metadata.clinivisa.com/api/v1/auth/login",
            expect.any(Object)
        );
    });

    it("returns a credential-specific 401 when OpenMetadata auth rejects the login", async () => {
        fetchMock.mockResolvedValueOnce(
            new Response('{"message":"Invalid credentials"}', {
                status: 401,
                headers: { "Content-Type": "application/json" },
            })
        );

        const res = await GET(new Request("http://localhost/api/marketplace/metadata?path=dataProducts"));
        const body = await res.json();

        expect(res.status).toBe(401);
        expect(body.code).toBe("OM_AUTH_FAILURE");
        expect(body.diagnosis).toContain("credentials");
    });

    it("reuses a cached auth token across repeated requests", async () => {
        fetchMock
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ accessToken: "cached-token", refreshToken: "refresh-token", expiryDuration: 3600 }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                })
            )
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ data: [{ id: "p1" }] }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                })
            )
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ data: [{ id: "p2" }] }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                })
            );

        const first = await GET(new Request("http://localhost/api/marketplace/metadata?path=dataProducts"));
        const second = await GET(new Request("http://localhost/api/marketplace/metadata?path=dataProducts"));

        expect(first.status).toBe(200);
        expect(second.status).toBe(200);
        expect(fetchMock).toHaveBeenCalledTimes(3);
        expect(fetchMock.mock.calls[0][0]).toBe("https://metadata.clinivisa.com/api/v1/auth/login");
        expect(fetchMock.mock.calls[1][0]).toBe("https://metadata.clinivisa.com/api/v1/dataProducts");
        expect(fetchMock.mock.calls[2][0]).toBe("https://metadata.clinivisa.com/api/v1/dataProducts");
    });

    it("refreshes cached token and retries once when OpenMetadata returns 401 expired token", async () => {
        fetchMock
            // Initial login + first fetch (stale token -> 401)
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ accessToken: "stale-token", refreshToken: "refresh-token", expiryDuration: 3600 }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                })
            )
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ code: 401, message: "Expired token!" }), {
                    status: 401,
                    headers: { "Content-Type": "application/json" },
                })
            )
            // Retry login + retry fetch
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ accessToken: "fresh-token", refreshToken: "refresh-token", expiryDuration: 3600 }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                })
            )
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ data: [{ id: "p1" }] }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                })
            );

        const res = await GET(new Request("http://localhost/api/marketplace/metadata?path=dataProducts"));
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.data).toHaveLength(1);
        expect(fetchMock).toHaveBeenCalledTimes(4);
        expect(fetchMock.mock.calls[0][0]).toBe("https://metadata.clinivisa.com/api/v1/auth/login");
        expect(fetchMock.mock.calls[1][0]).toBe("https://metadata.clinivisa.com/api/v1/dataProducts");
        expect(fetchMock.mock.calls[2][0]).toBe("https://metadata.clinivisa.com/api/v1/auth/login");
        expect(fetchMock.mock.calls[3][0]).toBe("https://metadata.clinivisa.com/api/v1/dataProducts");
    });
});
