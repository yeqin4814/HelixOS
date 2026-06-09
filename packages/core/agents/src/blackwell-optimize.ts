/**
 * Blackwell Optimization Utility
 * 
 * Logic to redirect public or Tailscale URLs to direct local loopback connections
 * when running natively on the Blackwell server machine.
 */

export function resolveLocalUrl(url: string): string {
    // Only optimize if BLACKWELL_NATIVE_ENABLED is explicitly set to true
    if (process.env.BLACKWELL_NATIVE_ENABLED !== 'true') return url;

    const mappings: Record<string, string> = {
        'ollama-fast.clinivisa.com': 'localhost:11432', // Fast tier: Gemma 4 E4B QAT (must precede ollama.clinivisa.com)
        'ollama.clinivisa.com': 'localhost:11434',
        'medical.clinivisa.com': 'localhost:8080',
        'nexus.clinivisa.com': 'localhost:4044', // Assuming LiteLLM/Nexus proxy
        '100.102.193.58': 'localhost',
    };

    let optimizedUrl = url;
    let found = false;

    for (const [remote, local] of Object.entries(mappings)) {
        if (optimizedUrl.includes(remote)) {
            optimizedUrl = optimizedUrl.replace(remote, local).replace('https://', 'http://');
            found = true;
            break;
        }
    }

    if (found) {
        // We don't use the logger here to avoid circular dependencies with voltagent-config
        console.log(`[BLACKWELL-OPT] Redirected: ${url} -> ${optimizedUrl}`);
    }

    return optimizedUrl;
}
