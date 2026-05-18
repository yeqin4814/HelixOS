import { describe, it, expect } from "vitest";
import {
  isRecord,
  isString,
  isNumber,
  isArray,
  isNonNull,
} from "@/lib/types/guards";
import { assertDefined, exhaustiveCheck } from "@/lib/types/assertions";
import type { JsonValue, JsonObject, JsonArray } from "@/lib/types/json";
import type { SafeRecord, UnknownRecord } from "@/lib/types/records";

// ---------- Type-level tests (compile-time) ----------

// SafeRecord<T> replaces Record<string, any>
const _safeRec: SafeRecord<number> = { a: 1, b: 2 };
// @ts-expect-error — SafeRecord<number> should reject string values
const _safeRecBad: SafeRecord<number> = { a: "oops" };

// UnknownRecord is Record<string, unknown>
const _unknownRec: UnknownRecord = { x: 1, y: "two", z: true };

// JsonValue covers valid JSON primitives, arrays, and objects
const _jsonStr: JsonValue = "hello";
const _jsonNum: JsonValue = 42;
const _jsonBool: JsonValue = true;
const _jsonNull: JsonValue = null;
const _jsonArr: JsonValue = [1, "two", [3]];
const _jsonObj: JsonValue = { nested: { deep: [1, 2] } };

// JsonObject and JsonArray narrow correctly
const _jObj: JsonObject = { key: "val" };
const _jArr: JsonArray = [1, 2, 3];

void [_safeRec, _safeRecBad, _unknownRec, _jsonStr, _jsonNum, _jsonBool, _jsonNull, _jsonArr, _jsonObj, _jObj, _jArr];

// ---------- Runtime tests ----------

describe("type guards", () => {
  describe("isRecord", () => {
    it("returns true for plain objects", () => {
      expect(isRecord({})).toBe(true);
      expect(isRecord({ a: 1 })).toBe(true);
    });

    it("returns false for non-objects", () => {
      expect(isRecord(null)).toBe(false);
      expect(isRecord(undefined)).toBe(false);
      expect(isRecord(42)).toBe(false);
      expect(isRecord("str")).toBe(false);
      expect(isRecord([])).toBe(false);
    });

    it("narrows unknown to Record<string, unknown>", () => {
      const val: unknown = { foo: "bar" };
      if (isRecord(val)) {
        // If this compiles, the type guard works
        const _keys: string[] = Object.keys(val);
        const _v: unknown = val["foo"];
        expect(_keys).toContain("foo");
        expect(_v).toBe("bar");
      }
    });
  });

  describe("isString", () => {
    it("identifies strings", () => {
      expect(isString("hello")).toBe(true);
      expect(isString("")).toBe(true);
      expect(isString(42)).toBe(false);
      expect(isString(null)).toBe(false);
    });
  });

  describe("isNumber", () => {
    it("identifies numbers", () => {
      expect(isNumber(0)).toBe(true);
      expect(isNumber(3.14)).toBe(true);
      expect(isNumber(NaN)).toBe(true);
      expect(isNumber("5")).toBe(false);
    });
  });

  describe("isArray", () => {
    it("identifies arrays", () => {
      expect(isArray([])).toBe(true);
      expect(isArray([1, 2])).toBe(true);
      expect(isArray("not array")).toBe(false);
      expect(isArray({ length: 0 })).toBe(false);
    });
  });

  describe("isNonNull", () => {
    it("rejects null and undefined", () => {
      expect(isNonNull(null)).toBe(false);
      expect(isNonNull(undefined)).toBe(false);
    });

    it("accepts everything else", () => {
      expect(isNonNull(0)).toBe(true);
      expect(isNonNull("")).toBe(true);
      expect(isNonNull(false)).toBe(true);
    });
  });
});

describe("assertions", () => {
  describe("assertDefined", () => {
    it("returns the value when defined", () => {
      const val: string | undefined = "hello";
      const result: string = assertDefined(val, "should exist");
      expect(result).toBe("hello");
    });

    it("throws on undefined", () => {
      const val: string | undefined = undefined;
      expect(() => assertDefined(val, "missing")).toThrow("missing");
    });

    it("throws on null", () => {
      const val: string | null = null;
      expect(() => assertDefined(val, "was null")).toThrow("was null");
    });

    it("allows falsy defined values", () => {
      expect(assertDefined(0, "zero")).toBe(0);
      expect(assertDefined("", "empty")).toBe("");
      expect(assertDefined(false, "false")).toBe(false);
    });
  });

  describe("exhaustiveCheck", () => {
    it("ensures exhaustive switch coverage", () => {
      type Color = "red" | "blue";
      const handle = (c: Color): string => {
        switch (c) {
          case "red":
            return "R";
          case "blue":
            return "B";
          default:
            return exhaustiveCheck(c);
        }
      };
      expect(handle("red")).toBe("R");
      expect(handle("blue")).toBe("B");
    });

    it("throws if actually reached at runtime", () => {
      // Force a bad value past the type system
      expect(() => exhaustiveCheck("bad" as never)).toThrow();
    });
  });
});
