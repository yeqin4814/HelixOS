import { db } from "../lib/db"
import crypto from "crypto"

async function seed() {
    console.log("Seeding vendor and license metadata...")

    const now = new Date().toISOString()

    try {
        // 1. Clear existing
        await db.execute("DELETE FROM license_agreements;")
        await db.execute("DELETE FROM vendors;")

        // 2. Insert Vendors
        await db.execute(`
            INSERT INTO vendors (fqn, name, legal_name, procurement_contact, global_sla, billing_details, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            'Vendor.Clinivisa', 
            'Clinivisa', 
            'Clinivisa Inc.', 
            'accounts@clinivisa.com', 
            '99.9% Data Availability SLA', 
            'Monthly subscription, automated billing',
            now,
            now
        ])

        await db.execute(`
            INSERT INTO vendors (fqn, name, legal_name, procurement_contact, global_sla, billing_details, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            'Vendor.IQVIA', 
            'IQVIA', 
            'IQVIA Data Services', 
            'partners@iqvia.com', 
            'Standard Marketplace Data SLA', 
            'Per-transaction basis',
            now,
            now
        ])

        await db.execute(`
            INSERT INTO vendors (fqn, name, legal_name, procurement_contact, global_sla, billing_details, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            'Vendor.Flatiron', 
            'Flatiron Health', 
            'Flatiron Health LLC', 
            'contracts@flatiron.com', 
            'High-fidelity oncology data SLA', 
            'Annual data licensing model',
            now,
            now
        ])

        // 3. Insert specific license agreements for datasets
        // We link to assets by their expected OpenMetadata FQNs
        const licenses = [
            {
                assetFqn: 'HelixMarketplace.Dataset_Trial_A',
                vendorFqn: 'Vendor.Clinivisa',
                status: 'ACTIVE',
                type: 'ENTERPRISE',
                renewalDate: '2026-12-31',
                costCenter: 'R&D-CLIN-US'
            },
            {
                assetFqn: 'HelixMarketplace.Market_Access_Analytics',
                vendorFqn: 'Vendor.IQVIA',
                status: 'ACTIVE',
                type: 'PER_USER',
                renewalDate: '2026-06-15',
                costCenter: 'COMM-MKT-EU'
            },
            {
                assetFqn: 'HelixMarketplace.Oncology_RWE_Cohort',
                vendorFqn: 'Vendor.Flatiron',
                status: 'ACTIVE',
                type: 'ENTERPRISE',
                renewalDate: '2027-01-01',
                costCenter: 'R&D-ONCO-GLOBAL'
            }
        ]

        for (const lic of licenses) {
            await db.execute(`
                INSERT INTO license_agreements (id, vendor_fqn, asset_fqn, license_status, license_type, renewal_date, cost_center, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                crypto.randomUUID(),
                lic.vendorFqn,
                lic.assetFqn,
                lic.status,
                lic.type,
                lic.renewalDate,
                lic.costCenter,
                now,
                now
            ])
        }

        console.log("✅ Vendors and License Agreements seeded successfully.")
    } catch (error) {
        console.error("❌ Seeding failed:", error)
    }
}

seed()
