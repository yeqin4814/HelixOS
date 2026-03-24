import { describe, expect, it } from "vitest";

import {
    classifyOpenMetadataFailure,
    normalizeOpenMetadataBaseUrl,
} from "./config";

describe("OpenMetadata config", () => {
    it("normalizes the OpenMetadata base URL to api/v1", () => {
        expect(normalizeOpenMetadataBaseUrl("https://metadata.clinivisa.com")).toBe(
            "https://metadata.clinivisa.com/api/v1"
        );
        expect(normalizeOpenMetadataBaseUrl("https://metadata.clinivisa.com/")).toBe(
            "https://metadata.clinivisa.com/api/v1"
        );
        expect(normalizeOpenMetadataBaseUrl("https://metadata.clinivisa.com/api/v1/")).toBe(
            "https://metadata.clinivisa.com/api/v1"
        );
    });

    it("classifies Cloudflare tunnel failures distinctly from auth failures", () => {
        const tunnel = classifyOpenMetadataFailure({
            phase: "auth",
            status: 530,
            body: "<html><title>Cloudflare Tunnel error</title>Error 1033</html>",
        });

        expect(tunnel.code).toBe("OM_TUNNEL_UNAVAILABLE");
        expect(tunnel.httpStatus).toBe(503);
        expect(tunnel.diagnosis).toContain("tunnel");

        const auth = classifyOpenMetadataFailure({
            phase: "auth",
            status: 401,
            body: '{"message":"Invalid credentials"}',
        });

        expect(auth.code).toBe("OM_AUTH_FAILURE");
        expect(auth.httpStatus).toBe(401);
        expect(auth.diagnosis).toContain("credentials");
    });
});
