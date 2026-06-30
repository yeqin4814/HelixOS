import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

type ErrorDetails = {
  code?: string;
  retryable?: boolean;
  correlationId?: string;
  tenantId?: string;
  details?: unknown;
};

function resolveCorrelationId(req: Request): string {
  return req.headers.get("X-Request-ID") ?? req.headers.get("x-request-id") ?? randomUUID();
}

function resolveTenantId(req: Request): string | undefined {
  return req.headers.get("X-Tenant-ID") ?? req.headers.get("x-tenant-id") ?? req.headers.get("X-Workspace-ID") ?? req.headers.get("x-workspace-id") ?? undefined;
}

function writeApiErrorLog(meta: {
  route: string;
  method: string;
  correlationId: string;
  tenantId?: string;
  code: string;
  error: string;
}) {
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    level: "error",
    message: "api_request_failed",
    ...meta,
  }) + "\n";
  process.stderr.write(line);
}

export function jsonSuccess<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(
  message: string,
  status: number,
  details?: ErrorDetails
): NextResponse {
  return NextResponse.json(
    { success: false, error: message, ...details },
    { status }
  );
}

export function jsonCreated<T>(data: T): NextResponse {
  return jsonSuccess(data, 201);
}

export function jsonNoContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function jsonNotFound(resource?: string): NextResponse {
  const message = resource ? `${resource} not found` : "Not found";
  return jsonError(message, 404);
}

export function jsonBadRequest(
  message: string = "Bad request",
  details?: ErrorDetails
): NextResponse {
  return jsonError(message, 400, details);
}

export function jsonUnauthorized(
  message: string = "Unauthorized",
  details?: ErrorDetails
): NextResponse {
  return jsonError(message, 401, details);
}

export function jsonForbidden(
  message: string = "Forbidden",
  details?: ErrorDetails
): NextResponse {
  return jsonError(message, 403, details);
}

export function jsonServerError(
  message?: string,
  details?: ErrorDetails
): NextResponse {
  const isDev = process.env.NODE_ENV === "development";
  const errorMessage =
    isDev && message ? message : "Internal server error";
  return jsonError(errorMessage, 500, details);
}

export function withApiHandler(
  handler: (req: Request) => Promise<NextResponse>
): (req: Request) => Promise<NextResponse> {
  return async (req: Request) => {
    const correlationId = resolveCorrelationId(req);
    const tenantId = resolveTenantId(req);

    try {
      const response = await handler(req);
      response.headers.set("X-Request-ID", correlationId);
      return response;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";

      writeApiErrorLog({
        route: new URL(req.url).pathname,
        method: req.method,
        correlationId,
        tenantId,
        code: "INTERNAL_SERVER_ERROR",
        error: message,
      });

      const response = jsonServerError(message, {
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId,
        tenantId,
      });
      response.headers.set("X-Request-ID", correlationId);
      return response;
    }
  };
}
