import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  let OM_URL = process.env.OPENMETADATA_URL || 'https://metadata.clinivisa.com/api/v1';
  if (OM_URL.endsWith('/')) OM_URL = OM_URL.slice(0, -1);

  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');
  const index = searchParams.get('index') || 'table_search_index';
  
  try {
    // 1. Login to get JWT (OM Basic Auth needs this)
    const loginRes = await fetch(`${OM_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@open-metadata.org',
        password: Buffer.from('admin').toString('base64')
      })
    });

    if (!loginRes.ok) {
      const loginErr = await loginRes.text();
      console.error('OM Login Failed:', loginRes.status, loginErr);
      return NextResponse.json({ error: 'Auth failed', details: loginErr }, { status: 401 });
    }

    const { accessToken } = await loginRes.json();

    // 2. Determine target URL
    const targetUrl = path 
      ? `${OM_URL}/${path.replace(/^\//, '')}`
      : `${OM_URL}/search/query?q=fullyQualifiedName:HelixMarketplace.*&index=${index}&size=100`;

    console.log('OpenMetadata Proxy fetching from:', targetUrl);

    const response = await fetch(targetUrl, {
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      next: { revalidate: 60 } // Cache for 1 minute
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenMetadata API Error:', response.status, errorText);
      return NextResponse.json({ error: 'OpenMetadata API error', details: errorText }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('OpenMetadata Proxy error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
