export type ObservabilityError = {
  configured: boolean;
  error: string;
  timestamp: number;
};

export function createLangfuseHeaders(): Record<string, string> | null {
  const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
  const secretKey = process.env.LANGFUSE_SECRET_KEY;
  if (!publicKey || !secretKey) return null;
  return {
    Authorization: `Basic ${Buffer.from(`${publicKey}:${secretKey}`).toString('base64')}`,
    'Content-Type': 'application/json',
  };
}

function getBaseUrl(): string {
  return process.env.LANGFUSE_BASE_URL || 'https://cloud.langfuse.com';
}

export async function fetchLangfuse<T>(
  path: string,
  options?: { revalidate?: number }
): Promise<{ data: T | null; error: string | null }> {
  const headers = createLangfuseHeaders();
  if (!headers) {
    return { data: null, error: 'Langfuse not configured' };
  }

  try {
    const fetchOptions: any = { headers };
    if (options?.revalidate !== undefined) {
      fetchOptions.next = { revalidate: options.revalidate };
    }

    const response = await fetch(`${getBaseUrl()}${path}`, fetchOptions);

    if (!response.ok) {
      return { data: null, error: `Langfuse API error: ${response.statusText}` };
    }

    const data = await response.json();
    return { data: data as T, error: null };
  } catch (error: any) {
    return { data: null, error: error.message || 'Unknown error' };
  }
}
