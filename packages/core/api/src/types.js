import { z } from "zod";
export const AppRoleSchema = z.enum(["admin", "operations_lead", "business_user", "cdo", "scientist", "medtech_user"]);
//# sourceMappingURL=types.js.map