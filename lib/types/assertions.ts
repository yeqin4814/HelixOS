/**
 * Assertion utilities for runtime type narrowing.
 */
export function assertDefined<T>(
  value: T | null | undefined,
  message: string
): T {
  if (value == null) {
    throw new Error(message);
  }
  return value;
}

export function exhaustiveCheck(value: never): never {
  throw new Error(`Unhandled case: ${String(value)}`);
}
