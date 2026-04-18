/**
 * Type-safe utilities for eliminating `any` usage.
 *
 * @example
 * import { isRecord, assertDefined, type JsonValue, type SafeRecord } from "@/lib/types";
 */
export type { JsonValue, JsonObject, JsonArray } from "./json";
export type { SafeRecord, UnknownRecord } from "./records";
export { isRecord, isString, isNumber, isArray, isNonNull } from "./guards";
export { assertDefined, exhaustiveCheck } from "./assertions";
