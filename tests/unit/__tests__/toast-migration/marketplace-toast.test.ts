import { describe, it, expect } from "vitest"
import * as fs from "node:fs"
import * as path from "node:path"

const ROOT = path.resolve(__dirname, "../..")

const FILES = [
  "app/marketplace/page.tsx",
  "app/marketplace/assets/[id]/asset-detail-client.tsx",
  "app/marketplace/compare/page.tsx",
  "app/marketplace/datasets/[id]/page.tsx",
  "app/marketplace/use-cases/page.tsx",
  "app/marketplace/vendors/page.tsx",
  "app/agentic-marketplace/page.tsx",
  "components/domain/marketplace/management-dashboard.tsx",
]

describe("Toast → InlineFeedback migration", () => {
  for (const file of FILES) {
    const label = file.split("/").pop()!

    describe(label, () => {
      const src = () => fs.readFileSync(path.join(ROOT, file), "utf-8")

      it("does NOT import useToast", () => {
        expect(src()).not.toMatch(/import\s*\{[^}]*useToast[^}]*\}/)
      })

      it("does NOT import from sonner", () => {
        expect(src()).not.toMatch(/from\s+["']sonner["']/)
      })

      it("does NOT call toast.* or showToast", () => {
        const content = src()
        expect(content).not.toMatch(/\bshowToast\s*\(/)
        expect(content).not.toMatch(/\btoast\.(success|error|info|warning)\s*\(/)
      })

      it("imports useFeedback", () => {
        expect(src()).toMatch(/import\s*\{[^}]*useFeedback[^}]*\}\s*from\s*["']@\/lib\/hooks\/use-feedback["']/)
      })

      it("imports InlineStatus", () => {
        expect(src()).toMatch(/import\s*\{[^}]*InlineStatus[^}]*\}\s*from\s*["']@\/components\/ui\/inline-status["']/)
      })

      it("uses feedback = useFeedback()", () => {
        expect(src()).toMatch(/useFeedback\(\)/)
      })
    })
  }
})
