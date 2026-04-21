import { describe, it, expect } from "vitest"
import * as fs from "node:fs"
import * as path from "node:path"

const FILES = [
  "app/ai-model-registry/page.tsx",
  "app/command-center/issues/page.tsx",
  "app/contracts/page.tsx",
  "app/easl-center/page.tsx",
  "app/evidence-center/variables/page.tsx",
  "app/lineage/assets/[id]/node-inspector-client.tsx",
  "app/lineage/page.tsx",
  "app/omop-conversion/page.tsx",
]

const root = path.resolve(__dirname, "../..")

describe("Toast → inline feedback migration", () => {
  FILES.forEach((file) => {
    describe(file, () => {
      const src = fs.readFileSync(path.join(root, file), "utf-8")

      it("does NOT import useToast", () => {
        expect(src).not.toMatch(/useToast/)
      })

      it("does NOT import from sonner", () => {
        expect(src).not.toMatch(/from\s+['"]sonner['"]/)
      })

      it("does NOT call showToast or toast()", () => {
        expect(src).not.toMatch(/showToast\s*\(/)
        expect(src).not.toMatch(/(?<!\w)toast\s*\(/)
      })

      it("imports useFeedback", () => {
        expect(src).toMatch(/useFeedback/)
      })

      it("imports InlineStatus", () => {
        expect(src).toMatch(/InlineStatus/)
      })
    })
  })
})
