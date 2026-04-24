import { auth } from "@/lib/auth";
export class AuthService {
    async getSession(headers) {
        try {
            const session = await auth.api.getSession({
                headers,
            });
            if (!(session === null || session === void 0 ? void 0 : session.user))
                return null;
            return {
                id: session.user.id,
                email: session.user.email,
                role: session.user.role || "business_user",
            };
        }
        catch (_a) {
            return null;
        }
    }
    async isAuthenticated(request) {
        const user = await this.getSession(request.headers);
        return !!user;
    }
}
// Singleton for platform usage
export const authService = new AuthService();
//# sourceMappingURL=auth-service.js.map