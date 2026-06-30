import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import {
  jsonSuccess,
  jsonError,
  jsonCreated,
  jsonNoContent,
  jsonNotFound,
  jsonBadRequest,
  jsonUnauthorized,
  jsonForbidden,
  jsonServerError,
  withApiHandler,
} from "@/lib/api/response-helpers";

describe("response-helpers", () => {
  // ---------- jsonSuccess ----------
  it("jsonSuccess returns 200 with { success: true, data }", async () => {
    const res = jsonSuccess({ id: 1 });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ success: true, data: { id: 1 } });
    expect(res.headers.get("content-type")).toContain("application/json");
  });

  it("jsonSuccess with custom status", async () => {
    const res = jsonSuccess("ok", 202);
    expect(res.status).toBe(202);
    const body = await res.json();
    expect(body).toEqual({ success: true, data: "ok" });
  });

  // ---------- jsonError ----------
  it("jsonError returns correct status and error message", async () => {
    const res = jsonError("Not allowed", 403);
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body).toEqual({ success: false, error: "Not allowed" });
    expect(res.headers.get("content-type")).toContain("application/json");
  });

  it("jsonError includes details", async () => {
    const res = jsonError("Validation failed", 422, { fields: ["name"] });
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body).toEqual({
      success: false,
      error: "Validation failed",
      fields: ["name"],
    });
  });

  it("jsonError supports envelope fields", async () => {
    const res = jsonError("Timed out", 504, {
      code: "UPSTREAM_TIMEOUT",
      retryable: true,
      correlationId: "corr-1",
      tenantId: "tenant-a",
    });
    expect(res.status).toBe(504);
    const body = await res.json();
    expect(body).toEqual({
      success: false,
      error: "Timed out",
      code: "UPSTREAM_TIMEOUT",
      retryable: true,
      correlationId: "corr-1",
      tenantId: "tenant-a",
    });
  });

  // ---------- shorthand helpers ----------
  it("jsonCreated returns 201", async () => {
    const res = jsonCreated({ id: 42 });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body).toEqual({ success: true, data: { id: 42 } });
  });

  it("jsonNoContent returns 204", () => {
    const res = jsonNoContent();
    expect(res.status).toBe(204);
    // 204 should have no body
    expect(res.body).toBeNull();
  });

  it("jsonNotFound returns 404 with default message", async () => {
    const res = jsonNotFound();
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body).toEqual({ success: false, error: "Not found" });
  });

  it("jsonNotFound with custom resource name", async () => {
    const res = jsonNotFound("User");
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body).toEqual({ success: false, error: "User not found" });
  });

  it("jsonBadRequest returns 400", async () => {
    const res = jsonBadRequest();
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body).toEqual({
      success: false,
      error: "Bad request",
    });
  });

  it("jsonUnauthorized returns 401", async () => {
    const res = jsonUnauthorized();
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({
      success: false,
      error: "Unauthorized",
    });
  });

  it("jsonForbidden returns 403", async () => {
    const res = jsonForbidden();
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body).toEqual({
      success: false,
      error: "Forbidden",
    });
  });

  // ---------- jsonServerError ----------
  it("jsonServerError returns 500 with generic message", async () => {
    const res = jsonServerError();
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body).toEqual({ success: false, error: "Internal server error" });
  });

  // ---------- withApiHandler ----------
  it("withApiHandler catches exceptions and returns 500", async () => {
    const handler = withApiHandler(async () => {
      throw new Error("boom");
    });
    const req = new NextRequest("http://localhost/api/test");
    const res = await handler(req);
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error).toBeDefined();
  });

  it("withApiHandler injects correlationId and response header", async () => {
    const handler = withApiHandler(async () => {
      throw new Error("boom");
    });
    const req = new NextRequest("http://localhost/api/test", {
      headers: {
        "X-Request-ID": "req-abc",
        "X-Tenant-ID": "tenant-1",
      },
    });

    const res = await handler(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("req-abc");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "req-abc",
        tenantId: "tenant-1",
      })
    );
  });

  it("withApiHandler generates correlationId when request header is missing", async () => {
    const handler = withApiHandler(async () => {
      throw new Error("boom");
    });
    const req = new NextRequest("http://localhost/api/test");

    const res = await handler(req);
    const responseCorrelation = res.headers.get("X-Request-ID");

    expect(responseCorrelation).toBeTruthy();
    const body = await res.json();
    expect(body.correlationId).toBe(responseCorrelation);
  });

  it("withApiHandler passes through successful responses", async () => {
    const handler = withApiHandler(async () => jsonSuccess({ ok: true }));
    const req = new NextRequest("http://localhost/api/test");
    const res = await handler(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ success: true, data: { ok: true } });
  });
});
