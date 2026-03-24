export interface OpenMetadataConfig {
    baseUrl: string
    adminEmail: string
    adminPassword: string
}

export interface OpenMetadataFailureInput {
    phase: "auth" | "fetch"
    status: number
    body: string
}

export interface OpenMetadataFailure {
    code: "OM_TUNNEL_UNAVAILABLE" | "OM_AUTH_FAILURE" | "OM_FETCH_FAILURE"
    diagnosis: string
    httpStatus: number
    details: string
}

const DEFAULT_OM_URL = "https://metadata.clinivisa.com/api/v1"
const DEFAULT_OM_EMAIL = "admin@open-metadata.org"
const DEFAULT_OM_PASSWORD = "admin"

export function normalizeOpenMetadataBaseUrl(url: string): string {
    const trimmed = url.trim().replace(/\/+$/, "")

    if (trimmed.endsWith("/api/v1")) {
        return trimmed
    }

    if (trimmed.endsWith("/api")) {
        return `${trimmed}/v1`
    }

    return `${trimmed}/api/v1`
}

export function getOpenMetadataConfig(env: NodeJS.ProcessEnv = process.env): OpenMetadataConfig {
    return {
        baseUrl: normalizeOpenMetadataBaseUrl(env.OPENMETADATA_URL || DEFAULT_OM_URL),
        adminEmail: env.OPENMETADATA_ADMIN_EMAIL || DEFAULT_OM_EMAIL,
        adminPassword: env.OPENMETADATA_ADMIN_PASSWORD || DEFAULT_OM_PASSWORD,
    }
}

function isCloudflareTunnelFailure(status: number, body: string): boolean {
    const normalized = body.toLowerCase()
    return status === 530 ||
        normalized.includes("cloudflare tunnel error") ||
        normalized.includes("error 1033")
}

export function classifyOpenMetadataFailure({
    phase,
    status,
    body,
}: OpenMetadataFailureInput): OpenMetadataFailure {
    if (isCloudflareTunnelFailure(status, body)) {
        return {
            code: "OM_TUNNEL_UNAVAILABLE",
            httpStatus: 503,
            diagnosis: "OpenMetadata is unreachable because the upstream Cloudflare tunnel is unavailable.",
            details: body,
        }
    }

    if (phase === "auth") {
        return {
            code: "OM_AUTH_FAILURE",
            httpStatus: 401,
            diagnosis: "OpenMetadata rejected the configured credentials. Verify the admin email and password.",
            details: body,
        }
    }

    return {
        code: "OM_FETCH_FAILURE",
        httpStatus: status,
        diagnosis: "OpenMetadata responded, but the requested catalog resource could not be fetched.",
        details: body,
    }
}

export function getOpenMetadataLoginPayload(config: OpenMetadataConfig) {
    return {
        email: config.adminEmail,
        password: Buffer.from(config.adminPassword).toString("base64"),
    }
}
