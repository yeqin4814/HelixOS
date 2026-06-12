/**
 * Finding severity helpers (Slice 2).
 *
 * S1 findings are severity-prefixed strings ("Critical — …", "High — …").
 * S2 only needs the critical count for the lifecycle gate; full structured
 * finding objects with an explicit severity field arrive in S3.
 */

/** Counts findings whose SEVERITY PREFIX is "Critical" (case-insensitive). */
export function countCriticalFindings(findings: readonly string[]): number {
  return findings.filter((f) => /^\s*critical\b/i.test(f)).length
}
