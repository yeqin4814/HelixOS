/**
 * JSON-safe types to replace `any` in JSON contexts.
 */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonArray
  | JsonObject;

export type JsonObject = { [key: string]: JsonValue };
export type JsonArray = JsonValue[];
