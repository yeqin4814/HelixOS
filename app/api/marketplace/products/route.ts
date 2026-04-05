import { NextRequest, NextResponse } from 'next/server';
import { marketplaceService } from '@/lib/services/marketplace-service';
import { requireAuthenticated } from "@/lib/api/route-security";

/**
 * GET /api/marketplace/products
 * List all data products from the persistent Turso store.
 */
export async function GET(req: NextRequest) {
    try {
        const products = await marketplaceService.listDataProducts();
        return NextResponse.json(products);
    } catch (error) {
        console.error("Failed to fetch data products:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

/**
 * POST /api/marketplace/products
 * Create a new data product.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const product = await marketplaceService.createDataProduct(body);
        return NextResponse.json(product);
    } catch (error) {
        console.error("Failed to create data product:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
