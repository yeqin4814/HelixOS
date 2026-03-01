import { describe, expect, it } from "vitest"
import { mapAuthRoleToAccessRole } from "./user-role"

describe("mapAuthRoleToAccessRole", () => {
    it("maps business_user to Business User", () => {
        expect(mapAuthRoleToAccessRole("business_user")).toBe("Business User")
    })

    it("maps operations_lead to Operations Lead", () => {
        expect(mapAuthRoleToAccessRole("operations_lead")).toBe("Operations Lead")
    })

    it("maps admin to Admin", () => {
        expect(mapAuthRoleToAccessRole("admin")).toBe("Admin")
    })
})
