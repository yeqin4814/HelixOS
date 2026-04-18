/**
 * Type-safe record aliases to replace Record<string, any>.
 */
export type SafeRecord<T> = Record<string, T>;
export type UnknownRecord = Record<string, unknown>;
