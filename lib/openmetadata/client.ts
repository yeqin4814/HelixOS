import { classifyOpenMetadataFailure, getOpenMetadataConfig, getOpenMetadataLoginPayload } from "./config"

interface TokenCacheEntry {
    accessToken: string
    expiresAt: number
}

let tokenCache: TokenCacheEntry | null = null

export function resetOpenMetadataTokenCache() {
    tokenCache = null
}

function isTokenValid(entry: TokenCacheEntry | null, now = Date.now()): entry is TokenCacheEntry {
    return !!entry && entry.expiresAt > now
}

export async function getOpenMetadataAccessToken(fetchImpl: typeof fetch = fetch) {
    if (isTokenValid(tokenCache)) {
        return { accessToken: tokenCache.accessToken }
    }

    const config = getOpenMetadataConfig()
    const loginRes = await fetchImpl(`${config.baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(getOpenMetadataLoginPayload(config)),
    })

    if (!loginRes.ok) {
        const loginErr = await loginRes.text()
        const failure = classifyOpenMetadataFailure({
            phase: "auth",
            status: loginRes.status,
            body: loginErr,
        })

        return {
            failure,
            loginErr,
        }
    }

    const payload = await loginRes.json()
    const accessToken = payload.accessToken as string
    const expiryDuration = typeof payload.expiryDuration === "number" ? payload.expiryDuration : 3600
    tokenCache = {
        accessToken,
        // Refresh a little early to avoid edge-of-expiry failures.
        expiresAt: Date.now() + Math.max(expiryDuration - 60, 30) * 1000,
    }

    return { accessToken }
}
