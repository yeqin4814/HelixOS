import { auth } from "@/lib/auth";
import { IAuthService, SessionUser } from "./types";

export class AuthService implements IAuthService {
    async getSession(headers: Headers): Promise<SessionUser | null> {
        try {
            const session = await auth.api.getSession({
                headers,
            });
            if (!session?.user) return null;

            return {
                id: session.user.id,
                email: session.user.email,
                role: (session.user as any).role || "business_user",
            };
        } catch {
            return null;
        }
    }

    async isAuthenticated(request: Request): Promise<boolean> {
        const user = await this.getSession(request.headers);
        return !!user;
    }
}

// Singleton for platform usage
export const authService = new AuthService();
