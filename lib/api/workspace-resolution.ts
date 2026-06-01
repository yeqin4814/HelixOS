export type AuthUserLike = {
    id?: string;
    email?: string;
};

export type WorkspaceRole = "creator" | "verifier" | "viewer";

export type WorkspaceResolution = {
    workspaceId: string;
    principalId: string;
    role: WorkspaceRole;
};

export function resolvePrincipalFromAuthUser(user: AuthUserLike): string {
    return (user.id || user.email || "unknown").trim().toLowerCase();
}

export function resolveWorkspaceIdFromPrincipal(principalId: string): string {
    return `helix-user-${principalId}`;
}

export function resolveWorkspaceFromAuth(
    user: AuthUserLike,
    role: WorkspaceRole = "viewer"
): WorkspaceResolution {
    const principalId = resolvePrincipalFromAuthUser(user);
    return {
        workspaceId: resolveWorkspaceIdFromPrincipal(principalId),
        principalId,
        role,
    };
}

export function resolveWorkspaceIdFromAuthUser(user: AuthUserLike): string {
    return resolveWorkspaceFromAuth(user, "viewer").workspaceId;
}

export function resolveCreatorPrincipal(user: AuthUserLike): string {
    return resolveWorkspaceFromAuth(user, "creator").principalId;
}

export function resolveVerifierPrincipal(user: AuthUserLike): string {
    return resolveWorkspaceFromAuth(user, "verifier").principalId;
}