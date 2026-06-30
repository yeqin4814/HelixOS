import { describe, expect, it } from "vitest"

import { safeJsonClone, toPlainAgentState } from "@/lib/actions/utils/plain-response"

class FakeMessage {
    content: string

    constructor(content: string) {
        this.content = content
    }
}

describe("plain-response helpers", () => {
    it("safeJsonClone flattens class instances into plain objects", () => {
        const cloned = safeJsonClone({ message: new FakeMessage("hello") }) as any

        expect(cloned.message).toEqual({ content: "hello" })
        expect(cloned.message).not.toBeInstanceOf(FakeMessage)
    })

    it("toPlainAgentState keeps plan plain on the fallback path", () => {
        const state = {
            intent: "risk",
            plan: {
                tasks: [
                    { step: new FakeMessage("normalize") },
                ],
            },
            get results() {
                throw new Error("explode during candidate clone")
            },
        }

        const plain = toPlainAgentState(state) as any

        expect(plain.intent).toBe("risk")
        expect(plain.plan).toEqual({
            tasks: [
                { step: { content: "normalize" } },
            ],
        })
        expect(plain.plan.tasks[0].step).not.toBeInstanceOf(FakeMessage)
        expect(plain.results).toEqual({})
    })
})