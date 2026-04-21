import { NextRequest, NextResponse } from "next/server";

export function jsonSuccess<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(
  message: string,
  status: number,
  details?: Record<string, unknown>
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

export function jsonBadRequest(message: string = "Bad request"): NextResponse {
  return jsonError(message, 400);
}

export function jsonUnauthorized(
  message: string = "Unauthorized"
): NextResponse {
  return jsonError(message, 401);
}

export function jsonForbidden(message: string = "Forbidden"): NextResponse {
  return jsonError(message, 403);
}

export function jsonServerError(
  message?: string
): NextResponse {
  const isDev = process.env.NODE_ENV === "development";
  const errorMessage =
    isDev && message ? message : "Internal server error";
  return jsonError(errorMessage, 500);
}

export function withApiHandler(
  handler: (req: NextRequest) => Promise<NextResponse>
): (req: NextRequest) => Promise<NextResponse> {
  return async (req: NextRequest) => {
    try {
      return await handler(req);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      return jsonServerError(message);
    }
  };
}
