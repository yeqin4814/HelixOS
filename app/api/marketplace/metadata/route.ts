import { NextResponse } from 'next/server';
import {
  classifyOpenMetadataFailure,
  getOpenMetadataConfig,
} from '@/lib/openmetadata/config';
import { getOpenMetadataAccessToken, resetOpenMetadataTokenCache } from '@/lib/openmetadata/client';

/**
 * OpenMetadata Enterprise Proxy (Secure & Observable)
 * Standardizes metadata access for the Helix Marketplace.
 */

export async function GET(request: Request) {
  const config = getOpenMetadataConfig();

  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');
  const index = searchParams.get('index') || 'table_search_index';
  
  // 1. Sanitize Search Query/Path (FAIR Security)
  const sanitizedPath = path?.replace(/[^\w-.\/?=:&*]/gi, '');

  console.time('OM_PROXY_LATENCY');
  
  try {
    // 2. Construct Target URL (Optimized for FAIR Discovery)
    const omittedParams = ['path', 'index'];
    const queryAppend = Array.from(searchParams.entries())
      .filter(([key]) => !omittedParams.includes(key))
      .map(([key, val]) => `${key}=${val}`)
      .join('&');

    const targetUrl = sanitizedPath 
      ? `${config.baseUrl}/${sanitizedPath.replace(/^\//, '')}${sanitizedPath.includes('?') ? '&' : '?'}${queryAppend}`
      : `${config.baseUrl}/search/query?q=fullyQualifiedName:HelixMarketplace.*&index=${index}&${queryAppend}`;

    const fetchCatalogWithToken = async () => {
      const auth = await getOpenMetadataAccessToken(fetch);

      if ("failure" in auth && auth.failure) {
        return {
          authFailure: NextResponse.json({
            error: 'Helix Marketplace auth failed',
            code: auth.failure.code,
            diagnosis: auth.failure.diagnosis,
            details: auth.failure.details,
          }, { status: auth.failure.httpStatus }),
          response: null as Response | null,
        };
      }

      const accessToken = "accessToken" in auth ? auth.accessToken : "";
      const response = await fetch(targetUrl, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        next: { revalidate: 60 }
      });

      return {
        authFailure: null as NextResponse<unknown> | null,
        response,
      };
    };

    // 3. Proxied execution with one token-refresh retry for stale/expired cache entries.
    let { authFailure, response } = await fetchCatalogWithToken();

    if (authFailure) {
      console.error('[OM_AUTH_ERROR]', authFailure.status);
      return authFailure;
    }

    if (response && response.status === 401) {
      console.warn('[OM_TOKEN_STALE] Received 401 from OpenMetadata, resetting token cache and retrying once.');
      resetOpenMetadataTokenCache();
      ({ authFailure, response } = await fetchCatalogWithToken());
      if (authFailure) {
        console.error('[OM_AUTH_ERROR_RETRY]', authFailure.status);
        return authFailure;
      }
    }

    if (!response) {
      console.error('[OM_PROXY_CRITICAL]', 'Metadata proxy received no response object after auth flow.');
      return NextResponse.json({
        error: 'Metadata Service Interruption',
        code: 'OM_CONNECTION_ERROR',
        message: 'No response returned from metadata fetch',
      }, { status: 500 });
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[OM_API_ERROR]', response.status, targetUrl, errorText);
      const failure = classifyOpenMetadataFailure({
        phase: 'fetch',
        status: response.status,
        body: errorText,
      });
      return NextResponse.json({ 
        error: 'Catalog data unavailable',
        code: failure.code,
        diagnosis: failure.diagnosis,
        target: targetUrl,
        status: response.status,
        details: failure.details,
      }, { status: failure.httpStatus });
    }

    const data = await response.json();
    console.timeEnd('OM_PROXY_LATENCY');
    
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[OM_PROXY_CRITICAL]', error);
    console.timeEnd('OM_PROXY_LATENCY');
    return NextResponse.json({ 
      error: 'Metadata Service Interruption', 
      code: 'OM_CONNECTION_ERROR',
      message: error.message 
    }, { status: 500 });
  }
}
