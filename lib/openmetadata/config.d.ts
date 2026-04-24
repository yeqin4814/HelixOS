export interface OpenMetadataConfig {
    baseUrl: string;
    adminEmail: string;
    adminPassword: string;
}
export interface OpenMetadataFailureInput {
    phase: "auth" | "fetch";
    status: number;
    body: string;
}
export interface OpenMetadataFailure {
    code: "OM_TUNNEL_UNAVAILABLE" | "OM_AUTH_FAILURE" | "OM_FETCH_FAILURE";
    diagnosis: string;
    httpStatus: number;
    details: string;
}
export declare function normalizeOpenMetadataBaseUrl(url: string): string;
export declare function getOpenMetadataConfig(env?: NodeJS.ProcessEnv): OpenMetadataConfig;
export declare function classifyOpenMetadataFailure({ phase, status, body, }: OpenMetadataFailureInput): OpenMetadataFailure;
export declare function getOpenMetadataLoginPayload(config: OpenMetadataConfig): {
    email: string;
    password: string;
};
//# sourceMappingURL=config.d.ts.map