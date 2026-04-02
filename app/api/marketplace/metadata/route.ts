import { NextResponse } from 'next/server';
import {
  classifyOpenMetadataFailure,
  getOpenMetadataConfig,
} from '@/lib/openmetadata/config';
import { getOpenMetadataAccessToken } from '@/lib/openmetadata/client';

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
    // 2. Reuse a cached token when possible to avoid repeated auth round-trips.
    const auth = await getOpenMetadataAccessToken(fetch);

    if ("failure" in auth && auth.failure) {
      console.error('[OM_AUTH_ERROR]', auth.failure.httpStatus, auth.loginErr);
      return NextResponse.json({ 
        error: 'Helix Marketplace auth failed', 
        code: auth.failure.code,
        diagnosis: auth.failure.diagnosis,
        details: auth.failure.details,
      }, { status: auth.failure.httpStatus });
    }

    const accessToken = "accessToken" in auth ? auth.accessToken : ""
    
    // 3. Construct Target URL (Optimized for FAIR Discovery)
    const omittedParams = ['path', 'index'];
    const queryAppend = Array.from(searchParams.entries())
      .filter(([key]) => !omittedParams.includes(key))
      .map(([key, val]) => `${key}=${val}`)
      .join('&');

    const targetUrl = sanitizedPath 
      ? `${config.baseUrl}/${sanitizedPath.replace(/^\//, '')}${sanitizedPath.includes('?') ? '&' : '?'}${queryAppend}`
      : `${config.baseUrl}/search/query?q=fullyQualifiedName:HelixMarketplace.*&index=${index}&${queryAppend}`;

    // 4. Proxied Execution with Timing
    const response = await fetch(targetUrl, {
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      next: { revalidate: 60 } // Smart caching
    });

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
