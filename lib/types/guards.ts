/**
 * Runtime type guards for narrowing `unknown` safely.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isString(value: unknown): value is string {
  return typeof value === "string";
}

export function isNumber(value: unknown): value is number {
  return typeof value === "number";
}

export function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

export function isNonNull<T>(value: T | null | undefined): value is T {
  return value != null;
}
