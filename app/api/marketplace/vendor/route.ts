import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * API Route to fetch hybrid vendor and license metadata.
 * Part of the "Hybrid Reference Model" linking OpenMetadata to Helix OS Operations.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const assetFqn = searchParams.get('assetFqn');

  if (!assetFqn) {
    return NextResponse.json({ error: 'assetFqn required' }, { status: 400 });
  }

  try {
    // 1. Find the license agreement using the OpenMetadata Asset FQN as the key
    const licenses = await db.query(
      `SELECT * FROM license_agreements WHERE asset_fqn = ? LIMIT 1`,
      [assetFqn]
    );

    if (!licenses || licenses.length === 0) {
      return NextResponse.json({ found: false });
    }

    const license = licenses[0] as any;

    // 2. Fetch associated vendor details
    const vendors = await db.query(
      `SELECT * FROM vendors WHERE fqn = ? LIMIT 1`,
      [license.vendor_fqn]
    );

    if (!vendors || vendors.length === 0) {
        return NextResponse.json({ 
            found: true, 
            license: {
                status: license.license_status,
                type: license.license_type,
                renewalDate: license.renewal_date,
                costCenter: license.cost_center,
            },
            vendor: null
        });
    }

    const vendor = vendors[0] as any;

    return NextResponse.json({
      found: true,
      license: {
        status: license.license_status,
        type: license.license_type,
        renewalDate: license.renewal_date,
        costCenter: license.cost_center,
      },
      vendor: {
        name: vendor.name,
        contact: vendor.procurement_contact,
        sla: vendor.global_sla,
        fqn: vendor.fqn
      }
    });

  } catch (error: any) {
    console.error('Vendor API error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
