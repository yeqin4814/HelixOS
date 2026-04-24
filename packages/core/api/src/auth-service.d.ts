import { IAuthService, SessionUser } from "./types";
export declare class AuthService implements IAuthService {
    getSession(headers: Headers): Promise<SessionUser | null>;
    isAuthenticated(request: Request): Promise<boolean>;
}
export declare const authService: AuthService;
//# sourceMappingURL=auth-service.d.ts.map