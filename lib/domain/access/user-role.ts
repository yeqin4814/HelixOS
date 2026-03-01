import type { UserRole } from "@/components/auth-context"

export function mapAuthRoleToAccessRole(role: UserRole): "Business User" | "Operations Lead" | "Admin" {
    if (role === "business_user") return "Business User"
    if (role === "operations_lead") return "Operations Lead"
    return "Admin"
}
