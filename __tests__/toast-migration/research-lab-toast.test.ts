import { describe, it, expect } from "vitest"
import * as fs from "node:fs"
import * as path from "node:path"

const ROOT = path.resolve(__dirname, "../..")

const FILES = [
  "app/research-lab/biomarkers/page.tsx",
  "app/research-lab/biomarkers/hooks/use-biomarkers.ts",
  "app/research-lab/burden/page.tsx",
  "app/research-lab/insight-book/hooks/use-insight-book.ts",
  "app/research-lab/molecule-lab/hooks/use-molecule-lab.ts",
  "app/research-lab/oracle/hooks/use-safety-oracle.ts",
  "app/research-lab/red-team/page.tsx",
  "app/research-lab/red-team/remediation-architect.tsx",
  "app/research-lab/signals/page.tsx",
  "app/research-lab/simulator/page.tsx",
  "app/research-lab/submission/hooks/use-submission.ts",
  "app/research-lab/submission/page.tsx",
]

describe("Research Lab toast → inline feedback migration", () => {
  FILES.forEach((file) => {
    describe(file, () => {
      const content = fs.readFileSync(path.join(ROOT, file), "utf-8")

      it("should NOT import useToast", () => {
        expect(content).not.toMatch(/import\s*\{[^}]*useToast[^}]*\}\s*from/)
      })

      it("should NOT import from sonner", () => {
        expect(content).not.toMatch(/from\s+["']sonner["']/)
      })

      it("should NOT call showToast or toast(", () => {
        expect(content).not.toMatch(/showToast\s*\(/)
        expect(content).not.toMatch(/\btoast\s*\(/)
        expect(content).not.toMatch(/\btoast\.(success|error|info|loading)\s*\(/)
      })

      it("should import useFeedback", () => {
        expect(content).toMatch(/import\s*\{[^}]*useFeedback[^}]*\}\s*from\s+["']@\/lib\/hooks\/use-feedback["']/)
      })
    })
  })
})
