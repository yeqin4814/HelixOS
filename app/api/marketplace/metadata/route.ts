import { NextResponse } from 'next/server';

/**
 * OpenMetadata Enterprise Proxy (Secure & Observable)
 * Standardizes metadata access for the Helix Marketplace.
 */

export async function GET(request: Request) {
  const OM_URL = process.env.OPENMETADATA_URL || 'https://metadata.clinivisa.com/api/v1';
  const OM_EMAIL = process.env.OPENMETADATA_ADMIN_EMAIL || 'admin@open-metadata.org';
  const OM_PASSWORD = process.env.OPENMETADATA_ADMIN_PASSWORD || 'admin';

  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');
  const index = searchParams.get('index') || 'table_search_index';
  
  // 1. Sanitize Search Query/Path (FAIR Security)
  const sanitizedPath = path?.replace(/[^\w-.\/?=&]/gi, '');

  console.time('OM_PROXY_LATENCY');
  
  try {
    // 2. Perform Login with Secret Resolution
    const loginRes = await fetch(`${OM_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: OM_EMAIL,
        password: Buffer.from(OM_PASSWORD).toString('base64')
      })
    });

    if (!loginRes.ok) {
      const loginErr = await loginRes.text();
      console.error('[OM_AUTH_ERROR]', loginRes.status, loginErr);
      return NextResponse.json({ 
        error: 'Helix Marketplace auth failed', 
        code: 'OM_AUTH_FAILURE',
        details: loginErr 
      }, { status: 401 });
    }

    const { accessToken } = await loginRes.json();

    // 3. Construct Target URL (Optimized for FAIR Discovery)
    const targetUrl = sanitizedPath 
      ? `${OM_URL}/${sanitizedPath.replace(/^\//, '')}`
      : `${OM_URL}/search/query?q=fullyQualifiedName:HelixMarketplace.*&index=${index}&size=100`;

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
      return NextResponse.json({ 
        error: 'Catalog data unavailable',
        code: 'OM_FETCH_FAILURE',
        target: targetUrl,
        status: response.status 
      }, { status: response.status });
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
